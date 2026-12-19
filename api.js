const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

function buildHeaders(geminiKey, extra = {}) {
  const headers = { ...extra };
  if (geminiKey && geminiKey.trim()) {
    headers['X-Gemini-Api-Key'] = geminiKey.trim();
  }
  return headers;
}

export async function checkHealth(geminiKey = '') {
  const resp = await fetch(`${API_BASE}/api/health`, {
    headers: buildHeaders(geminiKey),
  });
  if (!resp.ok) {
    throw new Error(`Backend responded with ${resp.status}`);
  }
  return resp.json();
}

export async function analyzeResumeFile(file, geminiKey = '') {
  const formData = new FormData();
  formData.append('file', file);

  const resp = await fetch(`${API_BASE}/api/analyze-resume`, {
    method: 'POST',
    headers: buildHeaders(geminiKey),
    body: formData,
  });

  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err.detail || `Resume analysis failed (${resp.status})`);
  }
  return resp.json();
}

export async function searchLiveJobs(payload, geminiKey = '') {
  const resp = await fetch(`${API_BASE}/api/search-jobs`, {
    method: 'POST',
    headers: buildHeaders(geminiKey, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });

  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err.detail || `Job search failed (${resp.status})`);
  }
  return resp.json();
}
