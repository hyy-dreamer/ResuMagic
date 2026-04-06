from pydantic import BaseModel
from typing import Optional

class SystemConfigSchema(BaseModel):
    provider: str
    base_url: str
    api_key: str
    model_name: str
    user_custom_prompt: Optional[str] = ""
    user_skills: Optional[str] = ""
    saved_prompts: Optional[str] = "[]"

class MasterResumeSchema(BaseModel):
    master_markdown: str

class TailorRequestSchema(BaseModel):
    jd_text: str
    master_md: str
