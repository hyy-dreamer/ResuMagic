# ResuMagic

A privacy-focused, local-first, Bring-Your-Own-Key (BYOK) AI resume tailoring workspace. 

## Features

- **Privacy First**: All data is stored locally. The application connects directly to the model API (like OpenAI, Ollama, DeepSeek) from your machine.
- **Smart Extraction**: Drag & drop your messy historical resumes (PDF, Word) and let AI extract a structured "Master Markdown".
- **Tailored Generation**: Enter a target Job Description (JD), and the application streams a strictly-formatted, STAR-method ATS-friendly resume.
- **Advanced Export**: Breaks the constraints of conventional markdown; custom React renderers generate pure A4 print-ready PDFs without watermarks.

## Tech Stack
- Frontend: React + Vite + Tailwind CSS
- Backend: FastAPI + SQLite + Python OpenAI Client

## Quick Start
Ensure you have Python 3.10+ and Node.js 18+ (preferably Node 20) installed.

To run the full stack automatically (it will install missing backend dependencies and run both servers):
```bash
sh start.sh
```

Then visit `http://localhost:5173`.
