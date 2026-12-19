from fastapi import FastAPI, File, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.models import JobSearchRequest, JobSearchResponse, ResumeAnalysisResponse
from app.services.ats_analyzer import analyze_resume_with_gemini
from app.services.job_search import search_jobs_across_boards
from app.services.resume_parser import parse_resume_bytes

settings = get_settings()

app = FastAPI(
    title="JobPilot AI API",
    description="AI Resume ATS Analyzer & Live Multi-Board Job Finder powered by Gemini + FastAPI",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _resolve_api_key(header_key: str | None) -> str:
    if header_key and header_key.strip():
        return header_key.strip()
    return settings.gemini_api_key.strip()


@app.get("/api/health")
def health_check(x_gemini_api_key: str | None = Header(default=None)):
    resolved = _resolve_api_key(x_gemini_api_key)
    gemini_ready = bool(resolved and resolved != "your_gemini_api_key_here")
    return {
        "status": "ok",
        "service": "JobPilot AI FastAPI",
        "gemini_configured": gemini_ready,
        "model": settings.gemini_model,
    }


@app.post("/api/analyze-resume", response_model=ResumeAnalysisResponse)
async def analyze_resume(
    file: UploadFile = File(...),
    x_gemini_api_key: str | None = Header(default=None),
):
    filename = file.filename or "resume.pdf"
    if not filename.lower().endswith((".pdf", ".docx")):
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Please upload a PDF or DOCX resume.",
        )

    raw_bytes = await file.read()
    if len(raw_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(raw_bytes) > settings.max_resume_bytes:
        raise HTTPException(
            status_code=413,
            detail="File exceeds 5 MB limit. Please upload a smaller resume.",
        )

    try:
        parsed = parse_resume_bytes(filename, raw_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    api_key = _resolve_api_key(x_gemini_api_key)
    try:
        return analyze_resume_with_gemini(
            parsed=parsed,
            api_key=api_key,
            model_name=settings.gemini_model,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Gemini ATS analysis failed: {exc}",
        ) from exc


@app.post("/api/search-jobs", response_model=JobSearchResponse)
async def search_jobs(
    payload: JobSearchRequest,
    x_gemini_api_key: str | None = Header(default=None),
):
    api_key = _resolve_api_key(x_gemini_api_key)
    return await search_jobs_across_boards(
        req=payload,
        api_key=api_key,
        model_name=settings.gemini_model,
    )
