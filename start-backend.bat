@echo off
cd /d "%~dp0backend"
if not exist ".venv\Scripts\python.exe" (
  echo Virtual environment not found. Creating .venv...
  "C:\Users\Admin\AppData\Local\Programs\Python\Python312\python.exe" -m venv .venv
  ".venv\Scripts\python.exe" -m pip install -r requirements.txt
)
if not exist ".env" (
  copy .env.example .env >nul
)
echo Starting JobPilot AI FastAPI Backend on http://127.0.0.1:8000 ...
".venv\Scripts\python.exe" -m uvicorn app.main:app --reload --port 8000
pause
