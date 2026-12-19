import re
from pydantic import BaseModel, Field

from app.models import (
    CategoryBreakdown,
    CategoryScore,
    ExtractedProfile,
    ResumeAnalysisResponse,
    ResumeRecommendations,
)
from app.services.gemini_client import generate_structured_json
from app.services.resume_parser import ParsedResume


class _GeminiAnalysisPayload(BaseModel):
    overall_score: int = Field(ge=0, le=100)
    readiness_label: str
    readiness_summary: str
    categories: CategoryBreakdown
    recommendations: ResumeRecommendations
    profile: ExtractedProfile


def _tier_for_score(score: int) -> str:
    if score >= 85:
        return "Excellent"
    if score >= 70:
        return "Good"
    if score >= 50:
        return "Needs Improvement"
    return "Poor"


def _heuristic_fallback(parsed: ParsedResume) -> ResumeAnalysisResponse:
    """Provide deterministic text-grounded ATS scoring when no Gemini API key is set."""
    text_lower = parsed.text.lower()
    has_numbers = len(re.findall(r"\d+%|\d+\+|\$\d+|\d+\s*(?:years|yrs|ms|sla)", text_lower))
    common_sections = sum(
        1 for sec in ("experience", "skills", "education", "summary", "projects", "certification")
        if sec in text_lower
    )

    fmt_score = 72 + (8 if not parsed.has_tables else 0) + (8 if parsed.has_email and parsed.has_phone else 0) + (6 if 250 <= parsed.word_count <= 1100 else 0)
    fmt_score = min(96, fmt_score)

    kw_score = min(90, 52 + common_sections * 6 + min(has_numbers * 3, 14))
    skills_found = re.findall(
        r"\b(python|java|javascript|typescript|react|node\.?js|fastapi|django|aws|azure|gcp|docker|kubernetes|terraform|sql|postgresql|cisco|bgp|ospf|sd-wan|palo alto|linux|git|ci/cd|ansible)\b",
        text_lower,
    )
    unique_skills = sorted({s.upper() if len(s) <= 4 else s.title() for s in skills_found}) or [
        "Problem Solving",
        "Technical Support",
        "Documentation",
    ]
    skills_score = min(92, 58 + len(unique_skills) * 4)
    exp_score = min(90, 56 + min(has_numbers * 4, 20) + (8 if parsed.has_links else 0))

    overall = round((fmt_score + kw_score + skills_score + exp_score) / 4)
    readiness = (
        "Strong ATS Readiness"
        if overall >= 85
        else "Good ATS Readiness"
        if overall >= 70
        else "Needs ATS Optimization"
    )

    return ResumeAnalysisResponse(
        filename=parsed.filename,
        word_count=parsed.word_count,
        mode="demo_fallback",
        overall_score=overall,
        readiness_label=readiness,
        readiness_summary=(
            "Local heuristic scan complete. Add a Gemini API key in Settings or backend/.env "
            "for deep AI rewrite tips, keyword gaps, and automatic role extraction."
        ),
        categories=CategoryBreakdown(
            formatting=CategoryScore(
                score=fmt_score,
                tier=_tier_for_score(fmt_score),
                summary=f"{parsed.page_count} page(s), {parsed.word_count} words extracted cleanly.",
            ),
            keywords=CategoryScore(
                score=kw_score,
                tier=_tier_for_score(kw_score),
                summary=f"Detected {common_sections}/6 standard ATS sections.",
            ),
            skills=CategoryScore(
                score=skills_score,
                tier=_tier_for_score(skills_score),
                summary=f"Extracted {len(unique_skills)} recognizable technical keywords.",
            ),
            experience=CategoryScore(
                score=exp_score,
                tier=_tier_for_score(exp_score),
                summary=f"Found {has_numbers} quantified metric signals in bullet points.",
            ),
        ),
        recommendations=ResumeRecommendations(
            what_to_improve=[
                "Start every experience bullet with a strong action verb followed by a measurable outcome.",
                "Align your top summary headline directly with the exact job title you are targeting.",
                "Standardize dates as MMM YYYY (e.g., Jan 2023 – Present) across all sections.",
            ],
            what_to_remove=[
                "Remove multi-column layout tables or skill progress bars that confuse legacy ATS parsers."
                if parsed.has_tables
                else "Avoid generic filler phrases like 'Responsible for' or 'Team player without context'.",
                "Remove personal details such as date of birth, marital status, or full street address.",
            ],
            what_to_add=[
                "Add a dedicated Core Technical Skills section grouped by category for instant ATS keyword matching.",
                "Include LinkedIn/GitHub/portfolio URLs in the contact header."
                if not parsed.has_links
                else "Add quantified SLA, latency, revenue, or delivery metrics to your top 2 roles.",
            ],
            ats_tips_and_tricks=[
                "Mirror exact phrasing from target job descriptions (e.g., both 'CI/CD' and 'Continuous Integration').",
                "Keep critical keywords out of PDF headers/footers—many ATS parsers skip header/footer blocks.",
                "Save as a text-selectable single-column PDF or clean DOCX under 2 pages.",
            ],
        ),
        profile=ExtractedProfile(
            job_title="Software / Technical Specialist",
            total_years_exp=3.0,
            relevant_years_exp=3.0,
            preferred_exp_range="2–5 Years",
            industry="Technology & Cloud Services",
            education="Bachelor's Degree (Verify from resume)",
            certifications="Add verified certifications",
            target_titles=["Technical Engineer", "Systems Specialist", "Solutions Engineer"],
            skills=unique_skills[:14],
        ),
    )


def analyze_resume_with_gemini(
    parsed: ParsedResume,
    api_key: str,
    model_name: str = "gemini-3.5-flash-lite",
) -> ResumeAnalysisResponse:
    """Analyze extracted resume text with Gemini and return structured ATS diagnostics."""
    if not api_key or api_key == "your_gemini_api_key_here":
        return _heuristic_fallback(parsed)

    prompt = f"""
You are an expert Technical Recruiter and ATS (Applicant Tracking System) Evaluation Engine.
Analyze the candidate's resume text below accurately and honestly. Do NOT invent experience, certifications, or skills that are not supported by the resume.

Resume Metadata:
- Filename: {parsed.filename}
- Word Count: {parsed.word_count}
- Pages: {parsed.page_count}
- Contains DOCX Tables: {parsed.has_tables}
- Contact Email Found: {parsed.has_email}
- Contact Phone Found: {parsed.has_phone}
- Profile Links Found: {parsed.has_links}

Instructions:
1. Score overall ATS compatibility (0-100) and the 4 sub-categories:
   - formatting (structure, readability, ATS parsability, length)
   - keywords (role-specific terminology, section headings, tool/tech density)
   - skills (clarity, relevance, modern stack alignment)
   - experience (action verbs, quantified impact, chronology)
   Use tier values strictly from: "Excellent" (85+), "Good" (70-84), "Needs Improvement" (50-69), "Poor" (<50).
2. Provide specific, high-impact recommendations grounded in THIS resume:
   - what_to_improve (3-5 concrete edits with examples referencing actual parts of the resume)
   - what_to_remove (3-4 clutter/ATS blockers/outdated items if any)
   - what_to_add (3-5 missing high-value keywords, metrics, or certifications relevant to their field)
   - ats_tips_and_tricks (4 practical recruiter/ATS insider tips tailored to their domain)
3. Extract their real professional profile accurately:
   - job_title: most recent or strongest role title
   - total_years_exp & relevant_years_exp (numeric, e.g., 4.5)
   - preferred_exp_range (e.g., "3–6 Years")
   - industry, education, certifications (comma-separated or "None listed")
   - target_titles: 4-6 realistic target job titles they should search for on LinkedIn, Naukri, NaukriGulf, etc.
   - skills: 8-18 key technical skills extracted from the resume.

Resume Text:
\"\"\"
{parsed.text[:24000]}
\"\"\"
""".strip()

    payload = generate_structured_json(
        api_key=api_key,
        model_name=model_name,
        prompt=prompt,
        schema=_GeminiAnalysisPayload,
        temperature=0.2,
    )

    return ResumeAnalysisResponse(
        filename=parsed.filename,
        word_count=parsed.word_count,
        mode="live_ai",
        overall_score=payload.overall_score,
        readiness_label=payload.readiness_label,
        readiness_summary=payload.readiness_summary,
        categories=payload.categories,
        recommendations=payload.recommendations,
        profile=payload.profile,
    )
