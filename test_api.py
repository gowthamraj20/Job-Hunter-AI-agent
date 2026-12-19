import io
from docx import Document
from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def _sample_docx_bytes() -> bytes:
    doc = Document()
    doc.add_heading("Aarav Mehta — Senior Network Engineer", level=1)
    doc.add_paragraph("Email: aarav.mehta@example.com | Phone: +91 9876543210")
    doc.add_paragraph("https://linkedin.com/in/aaravmehta")
    doc.add_heading("Experience", level=2)
    doc.add_paragraph(
        "Managed enterprise BGP, OSPF, SD-WAN, and Palo Alto firewalls with 99.98% uptime "
        "across 140+ branch locations, reducing MTTR by 34%."
    )
    doc.add_heading("Skills", level=2)
    doc.add_paragraph("Cisco, BGP, OSPF, VXLAN, SD-WAN, Python, Ansible, AWS")
    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()


def test_health_endpoint():
    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"


def test_analyze_resume_rejects_bad_extension():
    resp = client.post(
        "/api/analyze-resume",
        files={"file": ("notes.txt", b"hello world", "text/plain")},
    )
    assert resp.status_code == 400


def test_analyze_resume_docx_fallback(monkeypatch):
    from app import main as main_module

    monkeypatch.setattr(main_module.settings, "gemini_api_key", "")
    resp = client.post(
        "/api/analyze-resume",
        files={
            "file": (
                "Aarav_Resume.docx",
                _sample_docx_bytes(),
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert 0 <= data["overall_score"] <= 100
    assert len(data["recommendations"]["ats_tips_and_tricks"]) >= 1
    assert len(data["profile"]["skills"]) >= 1


def test_country_region_inference_and_interleave():
    from app.models import JobSearchRequest
    from app.services.job_search import (
        _build_job_listing,
        _infer_country_and_region,
        _interleave_by_source,
    )

    assert _infer_country_and_region("London, England") == ("UK", "global")
    assert _infer_country_and_region("Dubai, UAE") == ("UAE", "global")
    assert _infer_country_and_region("Bengaluru, Karnataka") == ("India", "india")
    assert _infer_country_and_region("Berlin, Germany") == ("Germany", "global")
    assert _infer_country_and_region("Singapore") == ("Singapore", "global")

    req = JobSearchRequest(target_titles=["Network Engineer"], skills=["Cisco", "BGP"])
    j1 = _build_job_listing(
        prefix="LNK", title="Net Eng 1", company="A", location="India",
        source="LinkedIn Jobs", job_url="https://linkedin.com/jobs/1", req=req,
    )
    j2 = _build_job_listing(
        prefix="LNK", title="Net Eng 2", company="B", location="India",
        source="LinkedIn Jobs", job_url="https://linkedin.com/jobs/2", req=req,
    )
    j3 = _build_job_listing(
        prefix="SHN", title="Net Eng 3", company="C", location="Bengaluru",
        source="Shine.com", job_url="https://www.shine.com/jobs/3", req=req,
        default_country="India", default_region="india",
    )
    mixed = _interleave_by_source([j1, j2, j3])
    assert [j.source for j in mixed] == ["LinkedIn Jobs", "Shine.com", "LinkedIn Jobs"]


def test_5mb_limit_and_recruiter_extraction():
    from app.services.job_search import _extract_recruiter_details

    oversized = b"x" * (5 * 1024 * 1024 + 1)
    resp = client.post(
        "/api/analyze-resume",
        files={"file": ("big.pdf", oversized, "application/pdf")},
    )
    assert resp.status_code == 413
    assert "5 MB" in resp.json()["detail"]

    parsed = _extract_recruiter_details(
        "Hiring Manager: Priya Nair. Send CV to careers@acmecorp.io or call +91 9876543210."
    )
    assert parsed is not None
    assert parsed["name"] == "Priya Nair"
    assert parsed["email"] == "careers@acmecorp.io"
    assert "9876543210" in parsed["phone"]
