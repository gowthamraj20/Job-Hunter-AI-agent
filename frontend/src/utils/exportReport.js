import * as XLSX from 'xlsx';

function toExcelRow(job) {
  return {
    'Job ID': job.id,
    'Job Title': job.title,
    'Company Name': job.company,
    Location: job.location,
    Country: job.country,
    'Experience Required': job.experience,
    Salary: job.salary,
    'Work Mode': job.work_mode,
    'Employment Type': job.emp_type,
    'Date Posted': job.posted_text,
    'Job Freshness': `${job.days_ago} days`,
    'Resume Match Score': `${job.match_score}%`,
    'Required Skills': (job.skills || []).join(', '),
    'Missing Skills': (job.missing_skills || []).join(', ') || 'None',
    'HR / Hiring Manager Name': job.recruiter?.name || 'Not publicly available',
    'HR Email': job.recruiter?.email || 'Not publicly available',
    'HR Phone Number': job.recruiter?.phone || 'Not publicly available',
    'Recruiter LinkedIn Profile': job.recruiter?.linkedin || '',
    'Company Website': job.recruiter?.website || '',
    'Direct Company Career Portal Link': job.career_url,
    'Job Board Source': job.source,
    'Original Job Listing URL': job.job_url,
  };
}

export function downloadExcelReport(jobs, filters) {
  const wb = XLSX.utils.book_new();
  const addSheet = (name, list) => {
    const rows = list.map(toExcelRow);
    const ws = XLSX.utils.json_to_sheet(rows);
    if (rows.length) {
      const keys = Object.keys(rows[0]);
      ws['!cols'] = keys.map((k) => ({ wch: Math.max(k.length + 4, 18) }));
      ws['!autofilter'] = {
        ref: XLSX.utils.encode_range({
          s: { r: 0, c: 0 },
          e: { r: rows.length, c: keys.length - 1 },
        }),
      };
    }
    XLSX.utils.book_append_sheet(wb, ws, name);
  };

  if (filters.region === 'both') {
    addSheet('India Jobs', jobs.filter((j) => j.region === 'india'));
    addSheet('Global Jobs', jobs.filter((j) => j.region === 'global'));
  } else {
    addSheet('Matching Jobs', jobs);
  }

  const metaWs = XLSX.utils.json_to_sheet([
    { Field: 'Export Date', Value: new Date().toISOString() },
    { Field: 'Region', Value: filters.region },
    { Field: 'Work Mode', Value: filters.workMode },
    { Field: 'Freshness Window', Value: `Last ${filters.freshnessDays} days` },
    { Field: 'Total Deduplicated Jobs', Value: jobs.length },
  ]);
  XLSX.utils.book_append_sheet(wb, metaWs, 'Search Filters');
  XLSX.writeFile(wb, 'JobPilot_AI_Job_Report.xlsx');
}

export function downloadCsvReport(jobs) {
  const rows = jobs.map(toExcelRow);
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'JobPilot_AI_Job_Report.csv';
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadAnalysisReport(analysis) {
  const { categories, recommendations } = analysis;
  const report = [
    'JOBPILOT AI — RESUME ATS ANALYSIS REPORT',
    `Resume: ${analysis.filename}`,
    `Generated: ${new Date().toISOString()}`,
    `Mode: ${analysis.mode}`,
    `Overall ATS Score: ${analysis.overall_score}/100 (${analysis.readiness_label})`,
    '',
    'Category Breakdown:',
    `- Resume Formatting: ${categories.formatting.score}/100 (${categories.formatting.tier}) — ${categories.formatting.summary}`,
    `- Keyword Optimization: ${categories.keywords.score}/100 (${categories.keywords.tier}) — ${categories.keywords.summary}`,
    `- Skills Relevance: ${categories.skills.score}/100 (${categories.skills.tier}) — ${categories.skills.summary}`,
    `- Experience Presentation: ${categories.experience.score}/100 (${categories.experience.tier}) — ${categories.experience.summary}`,
    '',
    'A. What to Improve:',
    ...recommendations.what_to_improve.map((x) => `- ${x}`),
    '',
    'B. What to Remove:',
    ...recommendations.what_to_remove.map((x) => `- ${x}`),
    '',
    'C. What to Add:',
    ...recommendations.what_to_add.map((x) => `- ${x}`),
    '',
    'ATS Tips & Tricks:',
    ...(recommendations.ats_tips_and_tricks || []).map((x) => `- ${x}`),
  ].join('\n');

  const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'JobPilot_AI_Resume_Analysis.txt';
  a.click();
  URL.revokeObjectURL(url);
}
