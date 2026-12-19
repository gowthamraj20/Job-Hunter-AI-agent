import io
import re
from dataclasses import dataclass
import fitz  # PyMuPDF
from docx import Document


@dataclass
class ParsedResume:
    filename: str
    text: str
    word_count: int
    page_count: int
    has_tables: bool
    has_email: bool
    has_phone: bool
    has_links: bool


def extract_text_from_pdf(data: bytes) -> tuple[str, int]:
    """Extract plain text and page count from a PDF byte buffer."""
    pages_text: list[str] = []
    with fitz.open(stream=data, filetype="pdf") as doc:
        page_count = len(doc)
        for page in doc:
            pages_text.append(page.get_text("text"))
    return "\n".join(pages_text).strip(), page_count


def extract_text_from_docx(data: bytes) -> tuple[str, bool]:
    """Extract text from paragraphs and tables of a DOCX byte buffer."""
    doc = Document(io.BytesIO(data))
    parts: list[str] = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
    has_tables = len(doc.tables) > 0
    for table in doc.tables:
        for row in table.rows:
            row_cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
            if row_cells:
                parts.append(" | ".join(row_cells))
    return "\n".join(parts).strip(), max(1, len(parts) // 35) if not has_tables else 1


def parse_resume_bytes(filename: str, data: bytes) -> ParsedResume:
    """Parse PDF or DOCX resume bytes into normalized text and structural signals."""
    lower = filename.lower()
    has_tables = False
    page_count = 1

    if lower.endswith(".pdf"):
        text, page_count = extract_text_from_pdf(data)
    elif lower.endswith(".docx"):
        doc = Document(io.BytesIO(data))
        has_tables = len(doc.tables) > 0
        text, page_count = extract_text_from_docx(data)
    else:
        raise ValueError("Unsupported file format. Please upload a PDF or DOCX file.")

    normalized = re.sub(r"\n{3,}", "\n\n", text).strip()
    if len(normalized) < 40:
        raise ValueError(
            "Could not extract readable text from the uploaded resume. "
            "If this is a scanned image PDF, please upload a text-based PDF or DOCX."
        )

    words = re.findall(r"\b\w+\b", normalized)
    has_email = bool(re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", normalized))
    has_phone = bool(re.search(r"(?:\+?\d[\d\s\-()]{7,}\d)", normalized))
    has_links = bool(re.search(r"(?:https?://|linkedin\.com|github\.com)", normalized, re.I))

    return ParsedResume(
        filename=filename,
        text=normalized,
        word_count=len(words),
        page_count=page_count,
        has_tables=has_tables,
        has_email=has_email,
        has_phone=has_phone,
        has_links=has_links,
    )
