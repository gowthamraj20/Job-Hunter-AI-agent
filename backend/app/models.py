from typing import Literal
from pydantic import BaseModel, Field


class CategoryScore(BaseModel):
    score: int = Field(ge=0, le=100)
    tier: Literal["Excellent", "Good", "Needs Improvement", "Poor"]
    summary: str


class CategoryBreakdown(BaseModel):
    formatting: CategoryScore
    keywords: CategoryScore
    skills: CategoryScore
    experience: CategoryScore


class ResumeRecommendations(BaseModel):
    what_to_improve: list[str]
    what_to_remove: list[str]
    what_to_add: list[str]
    ats_tips_and_tricks: list[str]


class ExtractedProfile(BaseModel):
    job_title: str
    total_years_exp: float = Field(ge=0, le=50)
    relevant_years_exp: float = Field(ge=0, le=50)
    preferred_exp_range: str
    industry: str
    education: str
    certifications: str
    target_titles: list[str]
    skills: list[str]


class ResumeAnalysisResponse(BaseModel):
    filename: str
    word_count: int
    mode: Literal["live_ai", "demo_fallback"]
    overall_score: int = Field(ge=0, le=100)
    readiness_label: str
    readiness_summary: str
    categories: CategoryBreakdown
    recommendations: ResumeRecommendations
    profile: ExtractedProfile


class JobSearchRequest(BaseModel):
    target_titles: list[str] = Field(default_factory=list)
    skills: list[str] = Field(default_factory=list)
    job_title: str = ""
    total_years_exp: float = 3.0
    industry: str = ""
    region: Literal["india", "global", "both"] = "both"
    india_city: str = "All India"
    global_countries: list[str] = Field(default_factory=list)
    work_mode: Literal["Any", "Remote", "On-site", "Hybrid"] = "Any"
    freshness_days: int = 7
    has_resume: bool = True
    max_results: int | None = None
    platforms: list[str] = Field(
        default_factory=lambda: [
            "LinkedIn Jobs",
            "Naukri.com",
            "Naukrigulf",
            "Foundit",
            "Indeed",
            "GulfTalent",
            "Bayt",
            "Company Career Portals",
        ]
    )


class RecruiterInfo(BaseModel):
    name: str = "Not publicly available"
    email: str = "Not publicly available"
    phone: str = "Not publicly available"
    linkedin: str = ""
    agency: str = "In-house Talent Acquisition"
    source: str = "Public Job Listing"
    website: str = ""


class JobListing(BaseModel):
    id: str
    title: str
    company: str
    logo: str
    location: str
    country: str
    region: Literal["india", "global"]
    city: str
    experience: str
    exp_min: int = 0
    exp_level: Literal["Entry", "Mid", "Senior"] = "Mid"
    salary: str = "Not disclosed"
    work_mode: Literal["Remote", "On-site", "Hybrid"] = "Hybrid"
    emp_type: Literal["Full-time", "Permanent", "Contract"] = "Full-time"
    company_type: Literal["MNC", "Product-based", "Startup"] = "Product-based"
    posted_text: str = "Recently posted"
    days_ago: int = 3
    source: str
    skills: list[str] = Field(default_factory=list)
    missing_skills: list[str] = Field(default_factory=list)
    match_score: int = Field(ge=0, le=100, default=75)
    match_reason: str = ""
    job_url: str
    career_url: str
    recruiter: RecruiterInfo


class JobSearchResponse(BaseModel):
    mode: Literal["live_grounded", "public_feeds_only", "demo_fallback"]
    total_found: int
    sources_queried: list[str]
    warnings: list[str] = Field(default_factory=list)
    jobs: list[JobListing]
