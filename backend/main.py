from fastapi import FastAPI, Depends, UploadFile, File, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from database import get_db, init_db
from schemas import SystemConfigSchema, MasterResumeSchema, TailorRequestSchema
from llm_client import generate_master_resume, stream_tailored_resume
from document_parser import parse_document

app = FastAPI(title="ResuMagic API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    init_db()

@app.get("/api/config")
def get_config(db = Depends(get_db)):
    cursor = db.execute("SELECT provider, base_url, api_key, model_name, user_custom_prompt, user_skills, saved_prompts FROM system_config LIMIT 1")
    row = cursor.fetchone()
    if row:
        return dict(row)
    return {}

@app.post("/api/config")
def save_config(config: SystemConfigSchema, db = Depends(get_db)):
    cursor = db.execute("SELECT id FROM system_config LIMIT 1")
    row = cursor.fetchone()
    
    if row:
        db.execute("""
        UPDATE system_config 
        SET provider=?, base_url=?, api_key=?, model_name=?, user_custom_prompt=?, user_skills=?, saved_prompts=?
        WHERE id=1
        """, (config.provider, config.base_url, config.api_key, config.model_name, config.user_custom_prompt, config.user_skills, config.saved_prompts))
    else:
        db.execute("""
        INSERT INTO system_config (id, provider, base_url, api_key, model_name, user_custom_prompt, user_skills, saved_prompts)
        VALUES (1, ?, ?, ?, ?, ?, ?, ?)
        """, (config.provider, config.base_url, config.api_key, config.model_name, config.user_custom_prompt, config.user_skills, config.saved_prompts))
        
    db.commit()
    return {"status": "success"}

@app.post("/api/parse_resume")
async def parse_resume(file: UploadFile = File(...), db = Depends(get_db)):
    try:
        content = await file.read()
        raw_text = parse_document(file.filename, content)
        
        # Get config
        cursor = db.execute("SELECT * FROM system_config LIMIT 1")
        row = cursor.fetchone()
        config = dict(row) if row else {}
        
        master_md = await generate_master_resume(raw_text, config)
        
        # save to db
        db.execute("DELETE FROM user_data") # keep only one
        db.execute("INSERT INTO user_data (master_markdown) VALUES (?)", (master_md,))
        db.commit()
        
        return {"master_md": master_md}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/master_resume")
def get_master_resume(db = Depends(get_db)):
    cursor = db.execute("SELECT master_markdown, tailored_workspace FROM user_data ORDER BY id DESC LIMIT 1")
    row = cursor.fetchone()
    if row:
        return dict(row)
    return {"master_markdown": "", "tailored_workspace": ""}

@app.post("/api/master_resume")
def save_master_resume(data: MasterResumeSchema, db = Depends(get_db)):
    cursor = db.execute("UPDATE user_data SET master_markdown=? WHERE id=(SELECT id FROM user_data ORDER BY id DESC LIMIT 1)", (data.master_markdown,))
    if cursor.rowcount == 0:
         db.execute("INSERT INTO user_data (master_markdown) VALUES (?)", (data.master_markdown,))
    db.commit()
    return {"status": "success"}

@app.post("/api/tailor_resume")
async def tailor_resume(data: TailorRequestSchema, db = Depends(get_db)):
    cursor = db.execute("SELECT * FROM system_config LIMIT 1")
    row = cursor.fetchone()
    config = dict(row) if row else {}
    
    return StreamingResponse(
        stream_tailored_resume(data.master_md, data.jd_text, config),
        media_type="text/event-stream"
    )

# Mount frontend build if exists
FRONTEND_DIST = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")
if os.path.exists(FRONTEND_DIST):
    app.mount("/", StaticFiles(directory=FRONTEND_DIST, html=True), name="frontend")
