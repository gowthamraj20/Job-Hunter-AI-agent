import asyncio
import hashlib
import html as html_lib
import json
import re
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from urllib.parse import quote_plus

import httpx
from lxml import html as lxml_html
from pydantic import BaseModel

from app.models import JobListing, JobSearchRequest, JobSearchResponse, RecruiterInfo
from app.services.gemini_client import generate_structured_json

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
    )
}


def _make_logo(company: str) -> str:
    words = [w for w in re.split(r"\s+", company.strip()) if w]
    if len(words) >= 2:
        return (words[0][0] + words[1][0]).upper()
    return (company[:2] or "JP").upper()


def _make_id(prefix: str, title: str, company: str, url: str) -> str:
    digest = hashlib.sha1(f"{title}|{company}|{url}".encode("utf-8")).hexdigest()[:6].upper()
    return f"{prefix}-{digest}"


def compute_match(
    job_title: str,
    job_skills: list[str],
    job_desc: str,
    user_titles: list[str],
    user_skills: list[str],
) -> tuple[int, list[str], str]:
    """Compute a deterministic, transparent match score and missing skills list."""
    user_skill_set = {s.lower().strip() for s in user_skills if s.strip()}
    desc_lower = f"{job_title} {job_desc} {' '.join(job_skills)}".lower()

    matched = [s for s in user_skills if s.lower() in desc_lower]
    missing = [s for s in job_skills if s.lower().strip() not in user_skill_set][:4]

    skill_ratio = (len(matched) / max(1, min(len(user_skills), 8))) if user_skills else 0.5
    title_overlap = any(
        any(tok in job_title.lower() for tok in t.lower().split() if len(tok) > 2)
        for t in user_titles
    )
    score = min(98, max(52, round(54 + skill_ratio * 32 + (12 if title_overlap else 2))))
    reason = (
        f"Matches {len(matched)} resume skills"
        + (f" ({', '.join(matched[:4])})" if matched else "")
        + (" and aligns with target role." if title_overlap else ".")
    )
    return score, missing, reason


def _normalize_recruiter(raw_rec: dict | None, company: str, source: str, job_url: str) -> RecruiterInfo:
    raw_rec = raw_rec or {}
    email = str(raw_rec.get("email") or "").strip()
    phone = str(raw_rec.get("phone") or "").strip()
    if "@" not in email or "example" in email.lower():
        email = "Not publicly available"
    if len(re.sub(r"\D", "", phone)) < 7:
        phone = "Not publicly available"

    linkedin = str(raw_rec.get("linkedin") or "").strip()
    if not linkedin.startswith("http"):
        linkedin = f"https://www.linkedin.com/search/results/people/?keywords={quote_plus(company + ' recruiter')}"

    website = str(raw_rec.get("website") or "").strip()
    if not website.startswith("http"):
        website = job_url

    return RecruiterInfo(
        name=str(raw_rec.get("name") or "Talent Acquisition Team").strip() or "Talent Acquisition Team",
        email=email,
        phone=phone,
        linkedin=linkedin,
        agency=str(raw_rec.get("agency") or "In-house Talent Acquisition"),
        source=str(raw_rec.get("source") or source),
        website=website,
    )


def _infer_days_ago(text: str) -> int:
    low = text.lower()
    if "today" in low or "just" in low or "hour" in low or "minute" in low:
        return 0
    m = re.search(r"(\d+)\s+day", low)
    if m:
        return int(m.group(1))
    m_wk = re.search(r"(\d+)\s+week", low)
    if m_wk:
        return int(m_wk.group(1)) * 7
    m_mo = re.search(r"(\d+)\s+month", low)
    if m_mo:
        return int(m_mo.group(1)) * 30
    return 3


def _infer_work_mode(text: str, default: str = "Hybrid") -> str:
    low = text.lower()
    if "remote" in low or "work from home" in low or "wfh" in low:
        return "Remote"
    if "on-site" in low or "onsite" in low or "in-office" in low:
        return "On-site"
    if "hybrid" in low:
        return "Hybrid"
    return default


def _infer_country_and_region(location: str, default_country: str = "Global", default_region: str = "global") -> tuple[str, str]:
    low = location.lower()
    india_keys = (
        "india", "bengaluru", "bangalore", "hyderabad", "pune", "chennai",
        "mumbai", "gurugram", "gurgaon", "noida", "delhi", "kolkata",
        "ahmedabad", "kochi", "jaipur", "chandigarh", "indore",
    )
    if any(k in low for k in india_keys):
        return "India", "india"

    country_aliases: list[tuple[str, tuple[str, ...]]] = [
        ("UAE", ("uae", "united arab emirates", "dubai", "abu dhabi", "sharjah", "ajman")),
        ("Saudi Arabia", ("saudi arabia", "riyadh", "jeddah", "dammam")),
        ("Qatar", ("qatar", "doha")),
        ("UK", ("united kingdom", "uk", "london", "manchester", "birmingham", "leeds", "edinburgh", "glasgow", "bristol", "england", "scotland")),
        ("Germany", ("germany", "deutschland", "berlin", "munich", "münchen", "frankfurt", "hamburg", "dresden", "cologne", "stuttgart")),
        ("Netherlands", ("netherlands", "amsterdam", "rotterdam", "utrecht", "eindhoven", "the hague")),
        ("Singapore", ("singapore",)),
        ("Malaysia", ("malaysia", "kuala lumpur", "penang")),
        ("USA", ("united states", "usa", "u.s.", "new york", "san francisco", "austin", "seattle", "boston", "chicago", "california", "texas")),
        ("Canada", ("canada", "toronto", "vancouver", "montreal", "ottawa", "calgary")),
        ("Australia", ("australia", "sydney", "melbourne", "brisbane", "perth")),
    ]
    for normalized, aliases in country_aliases:
        if any(re.search(rf"\b{re.escape(alias)}\b", low) for alias in aliases):
            return normalized, "global"
    return default_country, default_region


def _slugify(text: str) -> str:
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", text.lower())).strip("-")


def _clean_text(text: str) -> str:
    without_tags = re.sub(r"<[^>]+>", " ", html_lib.unescape(text or ""))
    return re.sub(r"\s+", " ", without_tags).strip()


def _role_queries(req: JobSearchRequest) -> list[str]:
    primary = (req.target_titles[0] if req.target_titles else req.job_title) or "Software Engineer"
    primary = re.sub(r"\s+", " ", primary).strip()
    tokens = primary.split()
    queries = [primary]
    if len(tokens) >= 3:
        short = " ".join(tokens[-2:])
        if short.lower() != primary.lower():
            queries.append(short)
    return queries


def _parse_exp_min_level(exp_text: str, fallback_years: float) -> tuple[str, int, str]:
    m = re.search(r"(\d+)", exp_text or "")
    exp_min = int(m.group(1)) if m else max(0, int(fallback_years) - 1)
    level = "Senior" if exp_min >= 6 else ("Entry" if exp_min <= 1 else "Mid")
    display = exp_text.strip() if exp_text.strip() else f"{max(0, int(fallback_years) - 1)}–{int(fallback_years) + 2} Years"
    return display, exp_min, level


_NON_PERSON_NAMES = {
    "team", "talent", "acquisition", "manager", "recruiter", "hr", "human",
    "resources", "apply", "details", "contact", "company", "hiring", "department",
    "please", "email", "candidate", "position", "confidential", "unknown",
}


def _extract_recruiter_details(desc: str, explicit_name: str = "") -> dict | None:
    """Extract verifiable HR/Hiring Manager name, email, or phone if present in listing text."""
    clean_desc = html_lib.unescape(desc or "")
    plain_desc = re.sub(r"<[^>]+>", " ", clean_desc)
    plain_desc = re.sub(r"\s+", " ", plain_desc).strip()

    name = (explicit_name or "").strip()
    if not name:
        name_patterns = (
            r"(?:Hiring Manager|HR Contact|Recruiter|Talent Partner|Contact Person|Point of Contact)\s*[:\-–]\s*([A-Z][a-z]{1,20}(?:\s+[A-Z][a-z]{1,20}){1,2})",
            r"(?:Reach out to|Contact)\s+([A-Z][a-z]{1,20}\s+[A-Z][a-z]{1,20})(?:\s+at|\s+on|\.|,)",
        )
        for pat in name_patterns:
            m = re.search(pat, plain_desc)
            if m:
                candidate = m.group(1).strip()
                words = {w.lower() for w in candidate.split()}
                if not words & _NON_PERSON_NAMES:
                    name = candidate
                    break

    email = ""
    for em in re.findall(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", plain_desc):
        low_em = em.lower()
        if not any(bad in low_em for bad in ("example.com", "noreply", "no-reply", "sentry", "wixpress", "donotreply")):
            email = em
            break

    phone = ""
    ph_m = re.search(r"(?:tel:|call|phone|contact\s*no\.?|mobile)[:\s]*([+\d][\d\s\-()]{7,16}\d)", plain_desc, re.I)
    if ph_m:
        phone = ph_m.group(1).strip()

    if not name and not email and not phone:
        return None
    out: dict[str, str] = {}
    if name:
        out["name"] = name
    if email:
        out["email"] = email
    if phone:
        out["phone"] = phone
    return out


def _build_job_listing(
    *,
    prefix: str,
    title: str,
    company: str,
    location: str,
    source: str,
    job_url: str,
    req: JobSearchRequest,
    skills: list[str] | None = None,
    desc: str = "",
    salary: str = "Not disclosed",
    experience: str = "",
    posted_text: str = "Recent",
    days_ago: int | None = None,
    work_mode: str | None = None,
    emp_type: str = "Full-time",
    company_type: str = "Product-based",
    default_country: str = "Global",
    default_region: str = "global",
    raw_recruiter: dict | None = None,
) -> JobListing:
    cleaned_title = _clean_text(title)[:110]
    cleaned_company = _clean_text(company)[:70] or f"{source} Employer"
    cleaned_loc = _clean_text(location)[:70] or default_country
    cleaned_desc = _clean_text(desc)[:900]
    country, reg = _infer_country_and_region(cleaned_loc, default_country=default_country, default_region=default_region)

    job_skills = [s.strip() for s in (skills or []) if s and s.strip()][:5]
    if not job_skills:
        blob = f"{cleaned_title} {cleaned_desc}".lower()
        job_skills = [s for s in req.skills if s.lower() in blob][:5] or req.skills[:4]

    score, missing, reason = compute_match(
        cleaned_title, job_skills, cleaned_desc, req.target_titles, req.skills
    )
    exp_display, exp_min, exp_level = _parse_exp_min_level(experience, req.total_years_exp)
    inferred_days = days_ago if days_ago is not None else _infer_days_ago(posted_text)
    inferred_mode = work_mode or _infer_work_mode(f"{cleaned_title} {cleaned_loc} {cleaned_desc}")
    city = cleaned_loc.split(",")[0].strip()[:40] or default_country

    extracted_rec = _extract_recruiter_details(desc)
    merged_rec: dict | None = None
    if extracted_rec or raw_recruiter:
        merged_rec = {**(extracted_rec or {}), **(raw_recruiter or {})}

    return JobListing(
        id=_make_id(prefix, cleaned_title, cleaned_company, job_url),
        title=cleaned_title,
        company=cleaned_company,
        logo=_make_logo(cleaned_company),
        location=cleaned_loc,
        country=country,
        region=reg,
        city=city,
        experience=exp_display,
        exp_min=exp_min,
        exp_level=exp_level,
        salary=_clean_text(salary) or "Not disclosed",
        work_mode=inferred_mode,
        emp_type=emp_type,
        company_type=company_type,
        posted_text=posted_text or "Recent",
        days_ago=inferred_days,
        source=source,
        skills=job_skills,
        missing_skills=missing,
        match_score=score,
        match_reason=reason,
        job_url=job_url,
        career_url=job_url,
        recruiter=_normalize_recruiter(merged_rec, cleaned_company, source, job_url),
    )


def _wants_global_country(req: JobSearchRequest, *aliases: str) -> bool:
    if req.region not in ("global", "both"):
        return False
    if not req.global_countries:
        return True
    selected = " ".join(req.global_countries).lower()
    return any(alias in selected for alias in aliases)


def _build_search_terms(req: JobSearchRequest) -> list[str]:
    terms: list[str] = []
    for raw in req.target_titles + req.skills[:8]:
        val = raw.lower().strip()
        if len(val) > 1 and val not in terms:
            terms.append(val)
        for tok in re.split(r"[\s/&,-]+", val):
            if len(tok) >= 3 and tok not in ("senior", "lead", "junior", "staff", "principal", "engineer", "developer") and tok not in terms:
                terms.append(tok)
    if "ai" not in terms and any("ai" in t.lower().split() for t in req.target_titles):
        terms.append("ai")
    return terms


def _matches_terms(blob: str, terms: list[str]) -> bool:
    if not terms:
        return True
    low = blob.lower()
    for term in terms:
        if len(term) <= 2:
            if re.search(rf"\b{re.escape(term)}\b", low):
                return True
        elif term in low:
            return True
    return False


async def _fetch_linkedin_guest(req: JobSearchRequest) -> list[JobListing]:
    """Fetch live public job cards from LinkedIn's public guest job search endpoint."""
    queries = (
        [t for t in req.target_titles[:2] if t.strip()]
        if not req.has_resume and len(req.target_titles) > 1
        else [(req.target_titles[0] if req.target_titles else req.job_title) or "Software Engineer"]
    )
    locations: list[str] = []
    if req.region in ("india", "both"):
        locations.append(req.india_city if req.india_city != "All India" else "India")
    if req.region in ("global", "both"):
        if req.global_countries:
            locations.extend(req.global_countries[:3])
        else:
            locations.append("United Arab Emirates")

    results: list[JobListing] = []
    async with httpx.AsyncClient(timeout=7.5, follow_redirects=True, headers=HEADERS) as client:
        for query in queries:
            for loc_query in locations:
                url = (
                    "https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search"
                    f"?keywords={quote_plus(query)}&location={quote_plus(loc_query)}&start=0"
                )
                try:
                    resp = await client.get(url)
                    if resp.status_code != 200 or not resp.text.strip():
                        continue
                    tree = lxml_html.fromstring(resp.text)
                    cards = tree.xpath("//li")
                    for card in cards[:5]:
                        title = " ".join(t.strip() for t in card.xpath('.//h3[contains(@class,"base-search-card__title")]/text()') if t.strip())
                        company = " ".join(c.strip() for c in card.xpath('.//h4[contains(@class,"base-search-card__subtitle")]//text()') if c.strip())
                        location = " ".join(l.strip() for l in card.xpath('.//span[contains(@class,"job-search-card__location")]/text()') if l.strip()) or loc_query
                        link_nodes = card.xpath('.//a[contains(@class,"base-card__full-link")]/@href')
                        job_url = (link_nodes[0].split("?")[0] if link_nodes else "").strip()
                        posted_text = " ".join(t.strip() for t in card.xpath('.//time/text()') if t.strip()) or "Recently posted"

                        if not title or not company or not job_url.startswith("http"):
                            continue

                        item = _build_job_listing(
                            prefix="LNK",
                            title=title,
                            company=company,
                            location=location,
                            source="LinkedIn Jobs",
                            job_url=job_url,
                            req=req,
                            posted_text=posted_text,
                            company_type="MNC",
                            default_country="Global",
                            default_region="global",
                        )
                        item.career_url = f"https://www.linkedin.com/company/{quote_plus(company.lower().replace(' ', '-'))}/jobs/"
                        results.append(item)
                except Exception:
                    continue
            if len(results) >= 10:
                break
    return results


async def _fetch_shine_jobs(req: JobSearchRequest) -> list[JobListing]:
    """Fetch live Indian job listings from Shine.com's SSR search pages."""
    if req.region not in ("india", "both"):
        return []

    results: list[JobListing] = []
    city_slug = _slugify(req.india_city) if req.india_city and req.india_city != "All India" else ""
    urls: list[str] = []
    for role_q in _role_queries(req):
        slug = _slugify(role_q)
        if not slug:
            continue
        if city_slug:
            urls.append(f"https://www.shine.com/job-search/{slug}-jobs-in-{city_slug}")
        urls.append(f"https://www.shine.com/job-search/{slug}-jobs")

    try:
        async with httpx.AsyncClient(timeout=8.0, follow_redirects=True, headers=HEADERS) as client:
            for url in urls:
                resp = await client.get(url)
                if resp.status_code != 200 or "result-card_card" not in resp.text:
                    continue
                tree = lxml_html.fromstring(resp.text)
                articles = tree.xpath('//article[contains(@class,"result-card_card")]')
                for art in articles[:7]:
                    title = " ".join(art.xpath('.//h2//a//text()')).strip()
                    company = " ".join(art.xpath('.//*[contains(@class,"result-card_company")]//text()')).strip()
                    posted = " ".join(art.xpath('.//*[contains(@class,"result-card_posted")]//text()')).strip() or "Recent"
                    href = (
                        art.xpath('.//meta[@itemprop="url" or @itemProp="url"]/@content')
                        or art.xpath('.//h2//a/@href')
                    )
                    raw_url = (href[0] if href else "").split("?")[0].strip()
                    job_url = raw_url if raw_url.startswith("http") else f"https://www.shine.com{raw_url}"
                    if not title or not job_url.startswith("http"):
                        continue

                    exp_text = " ".join(
                        art.xpath('.//*[contains(@class,"result-card_meta-item")][.//use[contains(@href,"briefcase")]]//*[contains(@class,"result-card_meta-text")]/text()')
                    ).strip()
                    sal_text = " ".join(
                        art.xpath('.//*[contains(@class,"result-card_meta-item")][.//use[contains(@href,"rupee")]]//*[contains(@class,"result-card_meta-text")]/text()')
                    ).strip()
                    loc_text = " ".join(
                        art.xpath('.//*[contains(@class,"result-card_meta-item")][.//use[contains(@href,"pin")]]//*[contains(@class,"result-card_meta-text")]/text()')
                    ).strip() or (req.india_city if req.india_city != "All India" else "India")
                    skills = [
                        s.strip()
                        for s in art.xpath('.//*[contains(@class,"result-card_skills-item")]/text()')
                        if s.strip()
                    ]
                    results.append(
                        _build_job_listing(
                            prefix="SHN",
                            title=title,
                            company=company or "Shine Employer",
                            location=loc_text,
                            source="Shine.com",
                            job_url=job_url,
                            req=req,
                            skills=skills,
                            salary=sal_text or "Not disclosed",
                            experience=exp_text,
                            posted_text=posted,
                            company_type="MNC",
                            default_country="India",
                            default_region="india",
                        )
                    )
                if results:
                    break
    except Exception:
        return results
    return results


async def _fetch_cutshort_jobs(req: JobSearchRequest) -> list[JobListing]:
    """Fetch live Indian tech & startup roles from Cutshort.io's hydrated SSR payload."""
    if req.region not in ("india", "both"):
        return []

    results: list[JobListing] = []
    urls: list[str] = []
    for rq in _role_queries(req):
        slug = _slugify(rq)
        if not slug:
            continue
        urls.append(f"https://cutshort.io/jobs/{slug}-jobs")
        if slug.endswith("-engineer") or slug == "engineer":
            eng_slug = re.sub(r"engineer$", "engineering", slug)
            urls.append(f"https://cutshort.io/jobs/{eng_slug}-jobs")
    if req.skills:
        skill_slug = _slugify(req.skills[0])
        if skill_slug:
            urls.append(f"https://cutshort.io/jobs/{skill_slug}-jobs")

    try:
        async with httpx.AsyncClient(timeout=8.0, follow_redirects=True, headers=HEADERS) as client:
            for url in urls:
                resp = await client.get(url)
                if resp.status_code != 200 or "__NEXT_DATA__" not in resp.text:
                    continue
                m = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', resp.text, re.S)
                if not m:
                    continue
                data = json.loads(m.group(1))
                queries = data.get("props", {}).get("pageProps", {}).get("dehydratedState", {}).get("queries", [])
                jobs: list[dict] = []
                for q in queries:
                    pd = ((q.get("state") or {}).get("data") or {}).get("data") or {}
                    candidate = (pd.get("pageData") or {}).get("jobs") if isinstance(pd, dict) else None
                    if isinstance(candidate, list) and candidate:
                        jobs = candidate
                        break
                if not jobs:
                    continue

                for j in jobs[:7]:
                    title = str(j.get("headline") or "").strip()
                    job_url = str(j.get("publicUrl") or "").strip()
                    if not title or not job_url.startswith("http"):
                        continue
                    comp_obj = j.get("companyId") or {}
                    comp_det = j.get("companyDetails") or {}
                    company = str(comp_obj.get("name") or comp_det.get("name") or "Cutshort Employer").strip()
                    if company.upper() == "MNC" and comp_obj.get("name"):
                        company = str(comp_obj["name"]).strip()
                    loc_list = j.get("locations") or []
                    location = str(j.get("locationsText") or (", ".join(loc_list) if loc_list else "Bengaluru, India"))
                    exp_obj = j.get("expRange") or {}
                    exp_str = ""
                    if exp_obj.get("min") is not None:
                        exp_str = f"{exp_obj.get('min')}–{exp_obj.get('max') or int(exp_obj.get('min')) + 3} Years"
                    fact = j.get("jobFactSummary") or {}
                    posted_label = str(fact.get("postedDateLabel") or "Recent")
                    days_ago = 3
                    posted_iso = str(fact.get("postedDate") or "")
                    if posted_iso:
                        try:
                            dt = datetime.fromisoformat(posted_iso.replace("Z", "+00:00"))
                            days_ago = max(0, (datetime.now(timezone.utc) - dt).days)
                        except ValueError:
                            days_ago = 3
                    remote_type = str(j.get("remoteType") or "")
                    work_mode = "Remote" if "remote_okay" in remote_type else None
                    rec_name = ((j.get("createdBy") or {}).get("name") or "").strip()
                    raw_rec = {"name": rec_name, "agency": company} if rec_name else None

                    results.append(
                        _build_job_listing(
                            prefix="CUT",
                            title=title,
                            company=company,
                            location=location,
                            source="Cutshort.io",
                            job_url=job_url,
                            req=req,
                            skills=[str(s) for s in (j.get("allSkills") or [])[:5]],
                            desc=str(j.get("sanitizedComment") or ""),
                            salary=str(j.get("salaryRangeText") or "Not disclosed"),
                            experience=exp_str,
                            posted_text=posted_label,
                            days_ago=days_ago,
                            work_mode=work_mode,
                            company_type="Startup",
                            default_country="India",
                            default_region="india",
                            raw_recruiter=raw_rec,
                        )
                    )
                if results:
                    break
    except Exception:
        return results
    return results


async def _fetch_internshala_jobs(req: JobSearchRequest) -> list[JobListing]:
    """Fetch live Indian full-time job listings from Internshala."""
    if req.region not in ("india", "both"):
        return []

    results: list[JobListing] = []
    urls = [f"https://internshala.com/jobs/{_slugify(rq)}-jobs/" for rq in _role_queries(req) if _slugify(rq)]
    try:
        async with httpx.AsyncClient(timeout=8.0, follow_redirects=True, headers=HEADERS) as client:
            for url in urls:
                resp = await client.get(url)
                if resp.status_code != 200 or "individual_internship" not in resp.text:
                    continue
                tree = lxml_html.fromstring(resp.text)
                cards = tree.xpath('//div[contains(@class,"individual_internship") and @data-href]')
                for card in cards[:5]:
                    href = str(card.get("data-href") or "").strip()
                    if not href:
                        continue
                    job_url = href if href.startswith("http") else f"https://internshala.com{href}"
                    title = " ".join(card.xpath('.//a[contains(@class,"job-title-href")]//text()')).strip()
                    company = " ".join(card.xpath('.//p[contains(@class,"company-name")]//text()')).strip()
                    loc = " ".join(card.xpath('.//*[contains(@class,"locations")]//a//text()')).strip() or "India"
                    sal = " ".join(card.xpath('.//*[contains(@class,"detail-row-1")]//*[contains(@class,"desktop")]//text()')).strip() or "Not disclosed"
                    exp = " ".join(card.xpath('.//*[contains(@class,"ic-16-briefcase")]/following-sibling::span[1]//text()')).strip()
                    if not title:
                        continue
                    results.append(
                        _build_job_listing(
                            prefix="INT",
                            title=title,
                            company=company or "Internshala Employer",
                            location=loc,
                            source="Internshala",
                            job_url=job_url,
                            req=req,
                            salary=sal,
                            experience=exp,
                            posted_text="Recent",
                            days_ago=2,
                            company_type="Startup",
                            default_country="India",
                            default_region="india",
                        )
                    )
                if results:
                    break
    except Exception:
        return results
    return results


async def _fetch_reed_uk_jobs(req: JobSearchRequest) -> list[JobListing]:
    """Fetch live UK job listings from Reed.co.uk's SSR Next.js data."""
    if not _wants_global_country(req, "uk", "united kingdom", "europe"):
        return []

    results: list[JobListing] = []
    urls = [f"https://www.reed.co.uk/jobs/{_slugify(rq)}-jobs" for rq in _role_queries(req) if _slugify(rq)]
    try:
        async with httpx.AsyncClient(timeout=8.0, follow_redirects=True, headers=HEADERS) as client:
            for url in urls:
                resp = await client.get(url)
                if resp.status_code != 200 or "__NEXT_DATA__" not in resp.text:
                    continue
                m = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', resp.text, re.S)
                if not m:
                    continue
                data = json.loads(m.group(1))
                jobs = (
                    data.get("props", {})
                    .get("pageProps", {})
                    .get("searchResults", {})
                    .get("jobs", [])
                )
                for item in jobs[:7]:
                    jd = item.get("jobDetail") or {}
                    title = str(jd.get("jobTitle") or "").strip()
                    job_id = jd.get("jobId")
                    if not title or not job_id:
                        continue
                    title_slug = _slugify(title) or "job"
                    job_url = f"https://www.reed.co.uk/jobs/{title_slug}/{job_id}"
                    company = str(jd.get("ouName") or "UK Employer").strip()
                    loc = str(jd.get("displayLocationName") or "United Kingdom").strip()
                    sal_from = jd.get("salaryFrom")
                    sal_to = jd.get("salaryTo")
                    salary = "Not disclosed"
                    if sal_from and sal_to:
                        salary = f"£{int(sal_from):,} – £{int(sal_to):,}"
                    elif sal_from:
                        salary = f"From £{int(sal_from):,}"

                    days_ago = 3
                    date_raw = str(jd.get("dateCreated") or "")
                    if date_raw:
                        try:
                            dt = datetime.fromisoformat(date_raw.replace("Z", "")).replace(tzinfo=timezone.utc)
                            days_ago = max(0, (datetime.now(timezone.utc) - dt).days)
                        except ValueError:
                            days_ago = 3

                    emp_type = "Full-time" if jd.get("isFullTime", True) else "Contract"
                    results.append(
                        _build_job_listing(
                            prefix="RED",
                            title=title,
                            company=company,
                            location=f"{loc}, UK" if "uk" not in loc.lower() else loc,
                            source="Reed.co.uk",
                            job_url=job_url,
                            req=req,
                            desc=str(jd.get("jobDescriptionSnippet") or ""),
                            salary=salary,
                            posted_text=f"{days_ago}d ago" if days_ago > 0 else "Today",
                            days_ago=days_ago,
                            emp_type=emp_type,
                            company_type="MNC",
                            default_country="UK",
                            default_region="global",
                        )
                    )
                if results:
                    break
    except Exception:
        return results
    return results


async def _fetch_himalayas_jobs(req: JobSearchRequest) -> list[JobListing]:
    """Fetch live international jobs with country/location metadata from Himalayas API."""
    if req.region == "india" and req.work_mode == "On-site":
        return []

    url = "https://himalayas.app/jobs/api?limit=80"
    results: list[JobListing] = []
    search_terms = _build_search_terms(req)
    country_filters = [c.lower() for c in req.global_countries]

    try:
        async with httpx.AsyncClient(timeout=8.0, follow_redirects=True, headers=HEADERS) as client:
            resp = await client.get(url)
            resp.raise_for_status()
            for j in resp.json().get("jobs", []):
                title = str(j.get("title") or "").strip()
                excerpt = str(j.get("excerpt") or "")
                cats = [str(c).replace("-", " ") for c in (j.get("categories") or [])[:5]]
                blob = f"{title} {' '.join(cats)} {excerpt}".lower()
                if not _matches_terms(blob, search_terms):
                    continue

                locs = [str(x) for x in (j.get("locationRestrictions") or []) if x]
                loc_str = ", ".join(locs[:2]) if locs else "Worldwide (Remote)"
                loc_low = loc_str.lower()

                if req.region == "india" and locs and not any(k in loc_low for k in ("india", "apac", "asia", "worldwide")):
                    continue
                if req.region == "global" and country_filters and locs and req.work_mode != "Remote":
                    aliases = list(country_filters)
                    if "uk" in aliases:
                        aliases.extend(["united kingdom", "europe"])
                    if "usa" in aliases:
                        aliases.extend(["united states", "north america"])
                    if "canada" in aliases:
                        aliases.append("north america")
                    if "australia" in aliases:
                        aliases.extend(["apac", "oceania"])
                    if "uae" in aliases:
                        aliases.extend(["united arab emirates", "dubai", "emea"])
                    if "singapore" in aliases:
                        aliases.append("apac")
                    if not any(a in loc_low for a in aliases):
                        continue

                job_url = str(j.get("applicationLink") or j.get("guid") or "https://himalayas.app/jobs")
                company = str(j.get("companyName") or "Himalayas Employer").strip()
                min_s, max_s = j.get("minSalary"), j.get("maxSalary")
                curr = str(j.get("currency") or "USD")
                salary = f"{curr} {int(min_s):,}–{int(max_s):,}" if min_s and max_s else "Not disclosed"
                pub_epoch = j.get("pubDate")
                days_ago = 2
                if isinstance(pub_epoch, (int, float)) and pub_epoch > 0:
                    days_ago = max(0, int((datetime.now(timezone.utc).timestamp() - pub_epoch) // 86400))

                results.append(
                    _build_job_listing(
                        prefix="HIM",
                        title=title,
                        company=company,
                        location=loc_str,
                        source="Himalayas",
                        job_url=job_url,
                        req=req,
                        skills=cats,
                        desc=excerpt,
                        salary=salary,
                        posted_text=f"{days_ago}d ago" if days_ago > 0 else "Today",
                        days_ago=days_ago,
                        work_mode="Remote",
                        emp_type="Full-time" if "full" in str(j.get("employmentType") or "").lower() else "Contract",
                        default_country="Global",
                        default_region="global",
                    )
                )
                if len(results) >= 6:
                    break
    except Exception:
        return results
    return results


async def _fetch_remoteok_jobs(req: JobSearchRequest) -> list[JobListing]:
    """Fetch live tech listings from RemoteOK's public JSON API."""
    if req.region == "india" and req.work_mode == "On-site":
        return []

    url = "https://remoteok.com/api"
    results: list[JobListing] = []
    search_terms = _build_search_terms(req)
    try:
        async with httpx.AsyncClient(timeout=8.0, follow_redirects=True, headers=HEADERS) as client:
            resp = await client.get(url)
            resp.raise_for_status()
            payload = resp.json()
            for j in (payload[1:120] if isinstance(payload, list) else []):
                if not isinstance(j, dict):
                    continue
                title = str(j.get("position") or "").strip()
                company = str(j.get("company") or "").strip()
                if not title or not company:
                    continue
                tags = [str(t) for t in (j.get("tags") or [])[:5]]
                desc = str(j.get("description") or "")[:600]
                blob = f"{title} {' '.join(tags)} {desc}".lower()
                if not _matches_terms(blob, search_terms):
                    continue

                loc = str(j.get("location") or "Worldwide (Remote)").strip() or "Worldwide (Remote)"
                if req.region == "india" and not any(k in loc.lower() for k in ("india", "worldwide", "anywhere", "apac", "remote")):
                    continue

                job_url = str(j.get("url") or j.get("apply_url") or "https://remoteok.com")
                sal_min, sal_max = j.get("salary_min"), j.get("salary_max")
                salary = f"USD {int(sal_min):,}–{int(sal_max):,}" if sal_min and sal_max else "Not disclosed"
                epoch = j.get("epoch")
                days_ago = 2
                if isinstance(epoch, (int, float)) and epoch > 0:
                    days_ago = max(0, int((datetime.now(timezone.utc).timestamp() - epoch) // 86400))

                results.append(
                    _build_job_listing(
                        prefix="ROK",
                        title=title,
                        company=company,
                        location=loc,
                        source="RemoteOK",
                        job_url=job_url,
                        req=req,
                        skills=tags,
                        desc=desc,
                        salary=salary,
                        posted_text=f"{days_ago}d ago" if days_ago > 0 else "Today",
                        days_ago=days_ago,
                        work_mode="Remote",
                        default_country="Global",
                        default_region="global",
                    )
                )
                if len(results) >= 6:
                    break
    except Exception:
        return results
    return results


async def _fetch_mercor_jobs(req: JobSearchRequest) -> list[JobListing]:
    """Fetch live remote AI & engineering openings from Mercor's live job sitemap."""
    if req.region == "india" and req.work_mode == "On-site":
        return []

    url = "https://work.mercor.com/sitemap.xml"
    results: list[JobListing] = []
    search_terms = _build_search_terms(req)
    fallback_tech = ("ai", "software", "engineer", "developer", "python", "java", "data", "ml", "cloud", "network")

    try:
        async with httpx.AsyncClient(timeout=8.0, follow_redirects=True, headers=HEADERS) as client:
            resp = await client.get(url)
            if resp.status_code != 200:
                return []
            locs = re.findall(r"<loc>(https://work\.mercor\.com/jobs/list_[^<]+)</loc>", resp.text)
            candidates: list[tuple[str, str, int]] = []
            for loc_url in locs:
                slug = loc_url.rstrip("/").split("/")[-1]
                if not slug or slug.startswith("list_"):
                    continue
                title = " ".join(w.upper() if w in ("ai", "ml", "ui", "ux", "qa", "devops", "llm", "sre") else w.capitalize() for w in slug.split("-"))
                low = title.lower()
                hits = sum(1 for t in search_terms if (re.search(rf"\b{re.escape(t)}\b", low) if len(t) <= 2 else t in low))
                if hits == 0 and req.work_mode == "Remote":
                    hits = 1 if any(k in low for k in fallback_tech) else 0
                if hits > 0:
                    candidates.append((title, loc_url, hits))

            candidates.sort(key=lambda x: x[2], reverse=True)
            for title, job_url, _ in candidates[:6]:
                results.append(
                    _build_job_listing(
                        prefix="MRC",
                        title=title,
                        company="Mercor",
                        location="Remote (Global)",
                        source="Mercor",
                        job_url=job_url,
                        req=req,
                        skills=[t for t in req.skills if t.lower() in title.lower()][:4] or ["AI", "Remote"],
                        desc=f"Remote opportunity via Mercor: {title}",
                        salary="Competitive Hourly / Contract",
                        posted_text="Active",
                        days_ago=1,
                        work_mode="Remote",
                        emp_type="Contract",
                        company_type="Product-based",
                        default_country="Global",
                        default_region="global",
                    )
                )
    except Exception:
        return results
    return results


async def _fetch_weworkremotely_jobs(req: JobSearchRequest) -> list[JobListing]:
    """Fetch live remote listings from WeWorkRemotely's RSS feed."""
    if req.region == "india" and req.work_mode == "On-site":
        return []

    url = "https://weworkremotely.com/remote-jobs.rss"
    results: list[JobListing] = []
    search_terms = _build_search_terms(req)
    try:
        async with httpx.AsyncClient(timeout=8.0, follow_redirects=True, headers=HEADERS) as client:
            resp = await client.get(url)
            if resp.status_code != 200 or "<item>" not in resp.text:
                return []
            root = ET.fromstring(resp.text)
            for item in root.findall(".//item"):
                raw_title = (item.findtext("title") or "").strip()
                link = (item.findtext("link") or "").strip()
                desc = (item.findtext("description") or "").strip()
                if not raw_title or not link.startswith("http"):
                    continue
                if ":" in raw_title:
                    company, title = [p.strip() for p in raw_title.split(":", 1)]
                else:
                    company, title = "WeWorkRemotely Employer", raw_title
                region_txt = (item.findtext("region") or "").strip()
                country_txt = (item.findtext("country") or "").strip()
                state_txt = (item.findtext("state") or "").strip()
                category_txt = (item.findtext("category") or "").strip()
                skills_txt = (item.findtext("skills") or "").strip()
                pub_raw = (item.findtext("pubDate") or "").strip()

                blob = f"{title} {category_txt} {skills_txt} {desc[:400]}".lower()
                if not _matches_terms(blob, search_terms):
                    continue

                loc = country_txt or state_txt or region_txt or "Worldwide (Remote)"
                days_ago = 2
                if pub_raw:
                    try:
                        dt = parsedate_to_datetime(pub_raw)
                        days_ago = max(0, (datetime.now(timezone.utc) - dt.astimezone(timezone.utc)).days)
                    except Exception:
                        days_ago = 2

                skill_list = [s.strip() for s in re.split(r"[,/]", skills_txt) if s.strip()][:4]
                if not skill_list and category_txt:
                    skill_list = [category_txt]

                results.append(
                    _build_job_listing(
                        prefix="WWR",
                        title=title,
                        company=company,
                        location=loc,
                        source="WeWorkRemotely",
                        job_url=link,
                        req=req,
                        skills=skill_list,
                        desc=desc,
                        posted_text=f"{days_ago}d ago" if days_ago > 0 else "Today",
                        days_ago=days_ago,
                        work_mode="Remote",
                        default_country="Global",
                        default_region="global",
                    )
                )
                if len(results) >= 6:
                    break
    except Exception:
        return results
    return results


async def _fetch_workingnomads_jobs(req: JobSearchRequest) -> list[JobListing]:
    """Fetch live curated remote jobs from WorkingNomads public JSON feed."""
    if req.region == "india" and req.work_mode == "On-site":
        return []

    url = "https://www.workingnomads.com/api/exposed_jobs/"
    results: list[JobListing] = []
    search_terms = _build_search_terms(req)
    try:
        async with httpx.AsyncClient(timeout=8.0, follow_redirects=True, headers=HEADERS) as client:
            resp = await client.get(url)
            resp.raise_for_status()
            for j in resp.json():
                title = str(j.get("title") or "").strip()
                company = str(j.get("company_name") or "WorkingNomads Employer").strip()
                job_url = str(j.get("url") or "").strip()
                if not title or not job_url.startswith("http"):
                    continue
                tags = [str(t) for t in re.split(r"[,/]", str(j.get("tags") or "")) if t.strip()][:5]
                desc = str(j.get("description") or "")[:600]
                if not _matches_terms(f"{title} {' '.join(tags)} {desc}", search_terms):
                    continue
                loc = str(j.get("location") or "Worldwide (Remote)").strip()
                results.append(
                    _build_job_listing(
                        prefix="WNM",
                        title=title,
                        company=company,
                        location=loc,
                        source="WorkingNomads",
                        job_url=job_url,
                        req=req,
                        skills=tags,
                        desc=desc,
                        posted_text="Recent",
                        days_ago=2,
                        work_mode="Remote",
                        default_country="Global",
                        default_region="global",
                    )
                )
                if len(results) >= 5:
                    break
    except Exception:
        return results
    return results


async def _fetch_iamexpat_jobs(req: JobSearchRequest) -> list[JobListing]:
    """Fetch live English-speaking IT/tech jobs in Netherlands & Germany from IAmExpat."""
    if not _wants_global_country(req, "netherlands", "germany", "europe"):
        return []

    targets: list[tuple[str, str]] = []
    if _wants_global_country(req, "netherlands", "europe"):
        targets.append(("https://www.iamexpat.nl/career/jobs-netherlands/it-technology-jobs", "Netherlands"))
    if _wants_global_country(req, "germany", "europe"):
        targets.append(("https://www.iamexpat.de/career/jobs-germany/it-technology-jobs", "Germany"))

    results: list[JobListing] = []
    search_terms = _build_search_terms(req)
    try:
        async with httpx.AsyncClient(timeout=8.0, follow_redirects=True, headers=HEADERS) as client:
            for base_url, default_country in targets:
                resp = await client.get(base_url)
                if resp.status_code != 200:
                    continue
                tree = lxml_html.fromstring(resp.text)
                links = tree.xpath('//a[contains(@href,"/career/jobs-") and string-length(normalize-space(.)) > 5]')
                seen_hrefs: set[str] = set()
                host_base = f"https://{base_url.split('/')[2]}"
                for a in links:
                    href = str(a.get("href") or "").strip()
                    if href.count("/") < 5 or href in seen_hrefs:
                        continue
                    seen_hrefs.add(href)
                    title = " ".join(t.strip() for t in a.xpath(".//text()") if t.strip())
                    if len(title) < 4 or not _matches_terms(title, search_terms):
                        continue
                    job_url = href if href.startswith("http") else f"{host_base}{href}"
                    results.append(
                        _build_job_listing(
                            prefix="IAE",
                            title=title,
                            company=f"IAmExpat {default_country} Partner",
                            location=default_country,
                            source=f"IAmExpat ({default_country})",
                            job_url=job_url,
                            req=req,
                            posted_text="Recent",
                            days_ago=3,
                            default_country=default_country,
                            default_region="global",
                        )
                    )
                    if len(results) >= 6:
                        break
    except Exception:
        return results
    return results


async def _fetch_mycareersfuture_sg_jobs(req: JobSearchRequest) -> list[JobListing]:
    """Fetch live Singapore jobs from the official MyCareersFuture v2 API."""
    if not _wants_global_country(req, "singapore", "sg", "apac"):
        return []

    results: list[JobListing] = []
    search_terms = _build_search_terms(req)
    try:
        async with httpx.AsyncClient(timeout=8.5, follow_redirects=True, headers=HEADERS) as client:
            for page in (0, 1):
                url = f"https://api.mycareersfuture.gov.sg/v2/jobs?limit=100&page={page}&sortBy=new_posting_date"
                resp = await client.get(url)
                if resp.status_code != 200:
                    break
                for j in resp.json().get("results", []):
                    title = str(j.get("title") or "").strip()
                    uuid = str(j.get("uuid") or "").strip()
                    if not title or not uuid:
                        continue
                    skill_objs = j.get("skills") or []
                    skills = [str(s.get("skill") or "").strip() for s in skill_objs if isinstance(s, dict) and s.get("skill")][:5]
                    desc = str(j.get("description") or "")[:900]
                    if not _matches_terms(f"{title} {' '.join(skills)} {desc}", search_terms):
                        continue

                    comp_obj = j.get("postedCompany") or j.get("hiringCompany") or {}
                    company = str(comp_obj.get("name") or "Singapore Employer").strip()
                    meta = j.get("metadata") or {}
                    job_url = str(meta.get("jobPostUrl") or f"https://www.mycareersfuture.gov.sg/job/{_slugify(title)}-{uuid}")
                    sal = j.get("salary") or {}
                    sal_min, sal_max = sal.get("minimum"), sal.get("maximum")
                    sal_type = ((sal.get("type") or {}).get("salaryType") or "Monthly")
                    salary = f"SGD {int(sal_min):,}–{int(sal_max):,} ({sal_type})" if sal_min and sal_max else "Not disclosed"
                    min_exp = j.get("minimumYearsExperience")
                    exp_str = f"{min_exp}–{int(min_exp) + 3} Years" if min_exp is not None else ""
                    emp_types = [str(e.get("employmentType") or "") for e in (j.get("employmentTypes") or []) if isinstance(e, dict)]
                    emp_type = "Contract" if any("contract" in e.lower() for e in emp_types) else "Full-time"

                    results.append(
                        _build_job_listing(
                            prefix="MCF",
                            title=title,
                            company=company,
                            location="Singapore",
                            source="MyCareersFuture SG",
                            job_url=job_url,
                            req=req,
                            skills=skills,
                            desc=desc,
                            salary=salary,
                            experience=exp_str,
                            posted_text="Recent",
                            days_ago=1,
                            emp_type=emp_type,
                            company_type="MNC",
                            default_country="Singapore",
                            default_region="global",
                        )
                    )
                    if len(results) >= 6:
                        break
                if len(results) >= 4:
                    break
    except Exception:
        return results
    return results


async def _fetch_randstad_sg_jobs(req: JobSearchRequest) -> list[JobListing]:
    """Fetch live Singapore IT/tech jobs from Randstad Singapore."""
    if not _wants_global_country(req, "singapore", "sg", "apac"):
        return []

    results: list[JobListing] = []
    search_terms = _build_search_terms(req)
    role_q = (req.target_titles[0] if req.target_titles else req.job_title) or "software engineer"
    slug = _slugify(role_q)
    urls = [
        f"https://www.randstad.com.sg/jobs/q-{slug}/" if slug else "https://www.randstad.com.sg/jobs/s-information-technology/",
        "https://www.randstad.com.sg/jobs/s-information-technology/",
    ]
    try:
        async with httpx.AsyncClient(timeout=8.5, follow_redirects=True, headers=HEADERS) as client:
            for idx, url in enumerate(urls):
                resp = await client.get(url)
                if resp.status_code != 200 or "cards__item" not in resp.text:
                    continue
                tree = lxml_html.fromstring(resp.text)
                for card in tree.xpath('//li[contains(@class,"cards__item")]')[:25]:
                    a_nodes = card.xpath('.//a[contains(@class,"cards__link")]')
                    if not a_nodes:
                        continue
                    title = " ".join(t.strip() for t in a_nodes[0].xpath(".//text()") if t.strip())
                    href = str(a_nodes[0].get("href") or "").strip()
                    if not title or not href:
                        continue
                    if idx == 1 and not _matches_terms(title, search_terms):
                        continue
                    job_url = href if href.startswith("http") else f"https://www.randstad.com.sg{href}"
                    meta_items = [
                        " ".join(t.strip() for t in li.xpath(".//text()") if t.strip())
                        for li in card.xpath('.//ul[contains(@class,"cards__meta")]/li')
                    ]
                    salary = next((m for m in meta_items if any(c in m.lower() for c in ("$", "sgd", "k", "month", "year"))), "Not disclosed")
                    loc = next((m for m in meta_items if "singapore" in m.lower()), "Singapore")
                    results.append(
                        _build_job_listing(
                            prefix="RSG",
                            title=title,
                            company="Randstad Singapore",
                            location=loc,
                            source="Randstad SG",
                            job_url=job_url,
                            req=req,
                            salary=salary,
                            posted_text="Recent",
                            days_ago=2,
                            company_type="MNC",
                            default_country="Singapore",
                            default_region="global",
                        )
                    )
                    if len(results) >= 6:
                        break
                if results:
                    break
    except Exception:
        return results
    return results


async def _fetch_remotive_jobs(req: JobSearchRequest) -> list[JobListing]:
    """Fetch live remote tech jobs from the free public Remotive API."""
    if req.region == "india" and req.work_mode == "On-site":
        return []
    query = (req.target_titles[0] if req.target_titles else req.job_title) or "Engineer"
    urls = [f"https://remotive.com/api/remote-jobs?search={quote_plus(query)}&limit=10"]
    short_tok = query.split()[0] if query.split() else ""
    if len(short_tok) >= 3 and short_tok.lower() != query.lower():
        urls.append(f"https://remotive.com/api/remote-jobs?search={quote_plus(short_tok)}&limit=12")
    if not req.has_resume:
        urls = ["https://remotive.com/api/remote-jobs?category=software-dev&limit=25"]

    results: list[JobListing] = []
    search_terms = _build_search_terms(req)
    try:
        async with httpx.AsyncClient(timeout=8.0, headers=HEADERS) as client:
            for url in urls:
                resp = await client.get(url)
                resp.raise_for_status()
                for j in resp.json().get("jobs", [])[:25]:
                    loc = j.get("candidate_required_location") or "Worldwide (Remote)"
                    if req.region == "india" and not any(k in loc.lower() for k in ("india", "worldwide", "anywhere", "apac")):
                        continue
                    tags = [str(t) for t in (j.get("tags") or [])[:5]]
                    title = str(j.get("title") or "Remote Role")
                    desc = str(j.get("description") or "")[:900]
                    if not req.has_resume and not _matches_terms(f"{title} {' '.join(tags)} {desc}", search_terms):
                        continue
                    company = str(j.get("company_name") or "Company")
                    job_url = str(j.get("url") or "https://remotive.com")
                    pub_raw = str(j.get("publication_date") or "")
                    days_ago = 3
                    if pub_raw:
                        try:
                            pub_dt = datetime.fromisoformat(pub_raw.replace("Z", "+00:00"))
                            days_ago = max(0, (datetime.now(timezone.utc) - pub_dt).days)
                        except ValueError:
                            days_ago = 3
                    is_india = "india" in loc.lower()
                    results.append(
                        _build_job_listing(
                            prefix="REM",
                            title=title,
                            company=company,
                            location=loc,
                            source="Remotive Public Feed",
                            job_url=job_url,
                            req=req,
                            skills=tags,
                            desc=desc,
                            salary=str(j.get("salary") or "Not disclosed") or "Not disclosed",
                            posted_text=f"{days_ago}d ago" if days_ago > 0 else "Today",
                            days_ago=days_ago,
                            work_mode="Remote",
                            emp_type="Full-time" if "full" in str(j.get("job_type", "")).lower() else "Contract",
                            default_country="India" if is_india else "Global",
                            default_region="india" if is_india else "global",
                        )
                    )
                    if len(results) >= 6:
                        break
                if results:
                    break
    except Exception:
        return results
    return results


async def _fetch_arbeitnow_jobs(req: JobSearchRequest) -> list[JobListing]:
    """Fetch live public jobs from the free Arbeitnow job board API."""
    if req.region == "india":
        return []
    url = "https://www.arbeitnow.com/api/job-board-api"
    results: list[JobListing] = []
    search_terms = _build_search_terms(req)
    try:
        async with httpx.AsyncClient(timeout=8.0, headers=HEADERS) as client:
            resp = await client.get(url)
            resp.raise_for_status()
            for j in resp.json().get("data", [])[:80]:
                title = str(j.get("title") or "")
                desc = str(j.get("description") or "")
                tags = [str(t) for t in (j.get("tags") or [])[:5]]
                blob = f"{title} {' '.join(tags)} {desc[:400]}".lower()
                if not _matches_terms(blob, search_terms):
                    continue
                company = str(j.get("company_name") or "Company")
                loc = str(j.get("location") or "Europe / Remote")
                job_url = str(j.get("url") or "https://www.arbeitnow.com")
                remote = bool(j.get("remote"))
                results.append(
                    _build_job_listing(
                        prefix="ARB",
                        title=title,
                        company=company,
                        location=loc,
                        source="Arbeitnow Public Feed",
                        job_url=job_url,
                        req=req,
                        skills=tags,
                        desc=desc[:800],
                        work_mode="Remote" if remote else "Hybrid",
                        emp_type="Permanent",
                        posted_text="Recent",
                        days_ago=3,
                        default_country="Germany",
                        default_region="global",
                    )
                )
                if len(results) >= 5:
                    break
    except Exception:
        return results
    return results


async def _fetch_jobicy_jobs(req: JobSearchRequest) -> list[JobListing]:
    """Fetch live jobs from Jobicy v2 API, geo-targeted by country when selected."""
    if req.region == "india" and req.work_mode == "On-site":
        return []

    geo_map = {
        "australia": ("australia", "Australia"),
        "canada": ("canada", "Canada"),
        "germany": ("germany", "Germany"),
        "netherlands": ("netherlands", "Netherlands"),
        "singapore": ("singapore", "Singapore"),
        "uae": ("uae", "UAE"),
        "uk": ("uk", "UK"),
        "united kingdom": ("uk", "UK"),
        "usa": ("usa", "USA"),
        "united states": ("usa", "USA"),
    }
    geos: list[tuple[str, str]] = []
    if req.region == "india":
        geos.append(("india", "India"))
    elif req.global_countries:
        for c in req.global_countries[:3]:
            low_c = c.lower().strip()
            if low_c in geo_map and geo_map[low_c] not in geos:
                geos.append(geo_map[low_c])
    if not geos:
        geos.append(("", "Global"))

    results: list[JobListing] = []
    search_terms = _build_search_terms(req)
    try:
        async with httpx.AsyncClient(timeout=8.0, headers=HEADERS) as client:
            for geo_slug, default_cty in geos:
                url = f"https://jobicy.com/api/v2/remote-jobs?count=12" + (f"&geo={geo_slug}" if geo_slug else "")
                resp = await client.get(url)
                if resp.status_code != 200:
                    continue
                for j in resp.json().get("jobs", []):
                    title = str(j.get("jobTitle") or "").strip()
                    company = str(j.get("companyName") or "Company").strip()
                    job_url = str(j.get("url") or "https://jobicy.com")
                    loc = str(j.get("jobGeo") or default_cty or "Worldwide")
                    excerpt = str(j.get("jobExcerpt") or "")
                    if not title:
                        continue
                    if not _matches_terms(f"{title} {excerpt}", search_terms):
                        continue
                    tags = [str(j.get("jobIndustry") or "Tech")]
                    results.append(
                        _build_job_listing(
                            prefix="JBC",
                            title=title,
                            company=company,
                            location=loc,
                            source="Jobicy",
                            job_url=job_url,
                            req=req,
                            skills=tags,
                            desc=excerpt,
                            posted_text="Recent",
                            days_ago=2,
                            work_mode="Remote",
                            default_country=default_cty,
                            default_region="india" if default_cty == "India" else "global",
                        )
                    )
                    if len(results) >= 8:
                        break
    except Exception:
        return results
    return results


class _ScoredJobItem(BaseModel):
    id: str
    match_score: int
    match_reason: str
    extracted_skills: list[str]
    missing_skills: list[str]


class _GeminiRerankPayload(BaseModel):
    items: list[_ScoredJobItem]


def _rerank_jobs_with_gemini(
    jobs: list[JobListing],
    req: JobSearchRequest,
    api_key: str,
    model_name: str,
) -> list[JobListing]:
    """Use Gemini structured JSON to refine match scores, extracted skills, and skill gaps for live fetched jobs."""
    if not jobs or not api_key or api_key == "your_gemini_api_key_here":
        return jobs

    compact = [
        {"id": j.id, "title": j.title, "company": j.company, "location": j.location, "skills": j.skills}
        for j in jobs[:24]
    ]
    prompt = f"""
Evaluate how well each live job posting matches this candidate profile.
Candidate Target Titles: {', '.join(req.target_titles[:5]) or req.job_title}
Candidate Skills: {', '.join(req.skills[:15])}
Candidate Experience: {req.total_years_exp} years
Industry: {req.industry}

For each job ID below, return:
- match_score (integer 45-98)
- match_reason (1 concise sentence explaining fit)
- extracted_skills (3-5 relevant technical skills inferred for the role)
- missing_skills (up to 3 skills the candidate may want to emphasize or learn)

Jobs:
{json.dumps(compact)}
""".strip()

    payload = generate_structured_json(
        api_key=api_key,
        model_name=model_name,
        prompt=prompt,
        schema=_GeminiRerankPayload,
        temperature=0.1,
    )
    by_id = {item.id: item for item in payload.items}

    user_skills_lower = [s.lower().strip() for s in req.skills if s.strip()]
    for j in jobs:
        if j.id in by_id:
            scored = by_id[j.id]
            j.match_score = max(40, min(98, scored.match_score))
            j.match_reason = scored.match_reason or j.match_reason
            if scored.extracted_skills:
                j.skills = scored.extracted_skills[:5]
            j.missing_skills = [
                ms
                for ms in scored.missing_skills
                if ms.strip()
                and not any(
                    ms.lower().strip() in us or us in ms.lower().strip()
                    for us in user_skills_lower
                )
            ][:3]
    return jobs


def _interleave_by_source(jobs: list[JobListing]) -> list[JobListing]:
    """Interleave jobs round-robin across boards so regional and global feeds rank fairly."""
    buckets: dict[str, list[JobListing]] = {}
    for job in jobs:
        buckets.setdefault(job.source, []).append(job)
    mixed: list[JobListing] = []
    lists = list(buckets.values())
    idx = 0
    while True:
        added = False
        for lst in lists:
            if idx < len(lst):
                mixed.append(lst[idx])
                added = True
        if not added:
            break
        idx += 1
    return mixed


async def search_jobs_across_boards(
    req: JobSearchRequest,
    api_key: str,
    model_name: str = "gemini-3.5-flash-lite",
) -> JobSearchResponse:
    """Discover and deduplicate live jobs across LinkedIn and regional/country job boards, ranked by Gemini."""
    warnings: list[str] = []
    sources_queried: list[str] = ["LinkedIn Jobs"]
    tasks = [_fetch_linkedin_guest(req)]

    if req.region in ("india", "both"):
        sources_queried.extend(["Shine.com (India)", "Cutshort.io (India)", "Internshala (India)"])
        tasks.extend([
            _fetch_shine_jobs(req),
            _fetch_cutshort_jobs(req),
            _fetch_internshala_jobs(req),
        ])

    if _wants_global_country(req, "uk", "united kingdom", "europe"):
        sources_queried.append("Reed.co.uk (UK)")
        tasks.append(_fetch_reed_uk_jobs(req))

    if _wants_global_country(req, "netherlands", "germany", "europe"):
        sources_queried.append("IAmExpat (NL / DE)")
        tasks.append(_fetch_iamexpat_jobs(req))

    if _wants_global_country(req, "singapore", "sg", "apac"):
        sources_queried.extend(["MyCareersFuture SG", "Randstad SG"])
        tasks.extend([
            _fetch_mycareersfuture_sg_jobs(req),
            _fetch_randstad_sg_jobs(req),
        ])

    if req.region in ("global", "both"):
        sources_queried.append("Arbeitnow (Germany / EU)")
        tasks.append(_fetch_arbeitnow_jobs(req))

    if req.work_mode == "Remote" or req.region in ("global", "both"):
        sources_queried.extend(["Mercor", "WeWorkRemotely", "WorkingNomads"])
        tasks.extend([
            _fetch_mercor_jobs(req),
            _fetch_weworkremotely_jobs(req),
            _fetch_workingnomads_jobs(req),
        ])

    sources_queried.extend(["Himalayas", "RemoteOK", "Remotive Public Feed", "Jobicy"])
    tasks.extend([
        _fetch_himalayas_jobs(req),
        _fetch_remoteok_jobs(req),
        _fetch_remotive_jobs(req),
        _fetch_jobicy_jobs(req),
    ])

    async def _guarded(coro):
        try:
            return await asyncio.wait_for(coro, timeout=10.0)
        except Exception:
            return []

    fetched = await asyncio.gather(*(_guarded(t) for t in tasks), return_exceptions=True)

    all_jobs: list[JobListing] = []
    for batch in fetched:
        if isinstance(batch, list):
            all_jobs.extend(batch)

    # Deduplicate by normalized (company, title)
    seen: set[tuple[str, str]] = set()
    deduped: list[JobListing] = []
    for job in all_jobs:
        key = (job.company.lower().strip(), re.sub(r"\s+", " ", job.title.lower().strip()))
        if key not in seen:
            seen.add(key)
            deduped.append(job)

    deduped = _interleave_by_source(deduped)

    has_key = bool(api_key and api_key != "your_gemini_api_key_here")
    if deduped and has_key:
        try:
            deduped = await asyncio.wait_for(
                asyncio.to_thread(_rerank_jobs_with_gemini, deduped, req, api_key, model_name),
                timeout=16.0,
            )
            mode = "live_grounded"
        except Exception:
            warnings.append("Gemini AI is temporarily busy; showing deterministic skill match scores.")
            mode = "public_feeds_only"
    elif deduped:
        mode = "public_feeds_only"
    else:
        warnings.append("Live job feeds returned no matches for those exact filters. Try broadening target titles.")
        mode = "demo_fallback"

    strong_matches = [j for j in deduped if j.match_score >= 60]
    if len(strong_matches) >= 5:
        deduped = [j for j in deduped if j.match_score >= 55]

    deduped.sort(key=lambda j: j.match_score, reverse=True)
    if req.max_results and req.max_results > 0:
        deduped = deduped[: req.max_results]

    return JobSearchResponse(
        mode=mode,
        total_found=len(deduped),
        sources_queried=sources_queried,
        warnings=warnings,
        jobs=deduped,
    )
