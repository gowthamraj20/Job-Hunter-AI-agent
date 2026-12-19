# Job Hunter AI — Resume ATS Analyzer & Multi-Board Job Finder

Built with **React + Vite + Tailwind CSS** on the frontend and **Python FastAPI + Google Gemini API (`gemini-3.5-flash-lite`)** on the backend.

## Features

- **AI Resume ATS Analyzer (`POST /api/analyze-resume`)**:
  - Parses PDF (`pymupdf`) and DOCX (`python-docx`) resumes (up to **5 MB**).
  - Returns overall ATS readiness score (`0–100`), category breakdowns (Formatting, Keywords, Skills, Experience), structured recommendations, and extracted profile skills/titles via Gemini Structured JSON.
- **Multi-Board Regional & Remote Job Search (`POST /api/search-jobs`)**:
  - **India**: LinkedIn Jobs, Shine.com, Cutshort.io, Internshala
  - **UK**: Reed.co.uk, LinkedIn Jobs, Jobicy (`uk`), Himalayas
  - **Singapore**: MyCareersFuture SG, Randstad SG, LinkedIn Jobs, Jobicy (`singapore`) + direct JobStreet SG launch
  - **Germany / Netherlands / EU**: Arbeitnow, IAmExpat (NL/DE), LinkedIn Jobs, Jobicy
  - **Australia / Canada / UAE / USA**: LinkedIn Jobs, Jobicy (country geo), Himalayas, RemoteOK, WeWorkRemotely, WorkingNomads, Mercor
  - **Remote Mode**: Mercor, WeWorkRemotely, WorkingNomads, Himalayas, RemoteOK, Remotive, Jobicy
- **Recruiter & HR Intelligence + Exports**:
  - Surfaces verifiable HR / Hiring Manager names, emails, and phones when present in listings.
  - One-click `.xlsx` (Excel via SheetJS) and `.csv` job report exports, plus a responsive **Mobile Recruiter Details Pop-up** and quick export bar.

## Project Structure

- `backend/` — FastAPI application, Gemini ATS & reranking services, regional job-board fetchers, and `pytest` suite (`tests/test_api.py`).
- `frontend/` — React + Vite + Tailwind UI (`src/App.jsx`, `src/components/FrostCursor.jsx`, `src/components/ApiKeyModal.jsx`, `src/components/OutreachAndMarket.jsx`, `src/components/SnowAndSantaFx.jsx`, `src/utils/exportReport.js`).
- `render.yaml`, `start-backend.bat`, `start-frontend.bat` — Deployment & local Windows runner configs.

## Local Setup

### 1. Backend (FastAPI + Python 3.12)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .\.venv\Scripts\python.exe
pip install -r requirements.txt
cp .env.example .env       # Set GEMINI_API_KEY
pytest -v
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. You can also set a session Gemini API key via **API Settings** in the top bar.
