import { useEffect, useMemo, useRef, useState } from 'react';
import { analyzeResumeFile, checkHealth, searchLiveJobs } from './api';
import ApiKeyModal from './components/ApiKeyModal';
import FrostCursor from './components/FrostCursor';
import OutreachAndMarket from './components/OutreachAndMarket';
import SnowAndSantaEngine, { CliSantaAndRoof, FooterSantaAndRoof } from './components/SnowAndSantaFx';
import {
  CERTIFIED_BOARDS,
  DEFAULT_ANALYSIS,
  GLOBAL_COUNTRY_MAP,
  INDIA_CITY_PILLS,
  REGION_PILLS,
} from './data/defaults';
import {
  downloadAnalysisReport,
  downloadCsvReport,
  downloadExcelReport,
} from './utils/exportReport';

const ATS_STAGES = [
  'Stage 1/5: Parsing PDF/DOCX layout & text layers...',
  'Stage 2/5: Extracting work history, tenure & role titles...',
  'Stage 3/5: Indexing technical skill graph...',
  'Stage 4/5: Running ATS keyword diff against live JDs...',
  'Stage 5/5: Computing readiness score & actionable diff...',
];

const ATS_STAGE_LABELS = [
  '1. AST Layout Parse',
  '2. Tenure Graph',
  '3. Skill Vectors',
  '4. Keyword Matrix',
  '5. Score & Actions',
];

const INDIA_KEYS = new Set(INDIA_CITY_PILLS.map((c) => c.key));

const scoreColorClass = (score) => {
  if (score >= 85) return 'text-emerald';
  if (score >= 70) return 'text-fg';
  if (score >= 50) return 'text-amber';
  return 'text-danger';
};

const barBgClass = (score) => {
  if (score >= 85) return 'bg-emerald';
  if (score >= 70) return 'bg-fg';
  if (score >= 50) return 'bg-amber';
  return 'bg-danger';
};

function RecruiterDetailsBody({ job }) {
  return (
    <>
      <div className="flex flex-col gap-1 pb-4 border-b border-border">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs text-subtle">
            {job.id} · {job.source}
          </span>
          <span className="font-mono text-xs text-emerald tabular-nums">
            {job.match_score}% match
          </span>
        </div>
        <h3 className="font-display text-lg font-bold text-fg">{job.title}</h3>
        <p className="text-xs text-muted">
          {job.company} · {job.location} · {job.experience}
        </p>
        {job.match_reason && (
          <p className="text-xs text-subtle mt-1">{job.match_reason}</p>
        )}
      </div>

      {(job.skills?.length > 0 || job.missing_skills?.length > 0) && (
        <div className="flex flex-wrap gap-1.5">
          {(job.skills || []).map((sk) => (
            <span
              key={sk}
              className="px-2 py-0.5 rounded bg-elevated border border-border font-mono text-[11px] text-fg"
            >
              {sk}
            </span>
          ))}
          {(job.missing_skills || []).map((gap) => (
            <span
              key={gap}
              className="px-2 py-0.5 rounded bg-surface border border-amber/40 font-mono text-[11px] text-amber"
            >
              Gap: {gap}
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <span className="font-mono text-xs uppercase tracking-wider text-subtle">
          Verifiable Recruiter Contact
        </span>
        <div className="rounded border border-border bg-surface divide-y divide-border font-mono text-xs">
          <div className="px-3.5 py-2.5 flex justify-between gap-2">
            <span className="text-subtle">HR / Hiring Manager</span>
            <span
              className={`text-right ${
                job.recruiter?.name && job.recruiter.name !== 'Talent Acquisition Team'
                  ? 'text-emerald font-semibold'
                  : 'text-fg'
              }`}
            >
              {job.recruiter?.name || 'Talent Acquisition Team'}
            </span>
          </div>
          <div className="px-3.5 py-2.5 flex justify-between gap-2">
            <span className="text-subtle">Agency</span>
            <span className="text-muted text-right">{job.recruiter?.agency || 'In-house Talent Acquisition'}</span>
          </div>
          <div className="px-3.5 py-2.5 flex justify-between gap-2">
            <span className="text-subtle">Email</span>
            <span className="text-fg text-right truncate">{job.recruiter?.email || 'Not publicly available'}</span>
          </div>
          <div className="px-3.5 py-2.5 flex justify-between gap-2">
            <span className="text-subtle">Phone</span>
            <span className="text-muted text-right">{job.recruiter?.phone || 'Not publicly available'}</span>
          </div>
          <div className="px-3.5 py-2.5 flex justify-between gap-2">
            <span className="text-subtle">Source</span>
            <span className="text-emerald text-right">{job.recruiter?.source || job.source}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <a
          href={job.job_url}
          target="_blank"
          rel="noopener noreferrer"
          className="h-9 rounded bg-fg text-bg hover:bg-fg-hover font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <span>Apply / View Job Listing</span>
          <span className="material-symbols-outlined text-sm" aria-hidden="true">arrow_outward</span>
        </a>
        {job.recruiter?.linkedin && (
          <a
            href={job.recruiter.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 rounded bg-elevated border border-border hover:border-border-strong text-xs font-medium text-fg inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Recruiter LinkedIn Profile</span>
            <span className="material-symbols-outlined text-sm" aria-hidden="true">open_in_new</span>
          </a>
        )}
      </div>
    </>
  );
}

export default function App() {
  const fileInputRef = useRef(null);

  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [geminiKey, setGeminiKey] = useState(() => sessionStorage.getItem('jp_gemini_key') || '');
  const [health, setHealth] = useState({
    online: false,
    geminiConfigured: false,
    model: 'gemini-3.5-flash-lite',
  });

  // Upload & ATS state
  const [uploadedFile, setUploadedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [atsError, setAtsError] = useState('');
  const [atsPhase, setAtsPhase] = useState('idle'); // 'idle' | 'loading' | 'done'
  const [atsProgress, setAtsProgress] = useState(0);
  const [atsStageIdx, setAtsStageIdx] = useState(0);
  const [atsRemSec, setAtsRemSec] = useState(12);
  const [analysis, setAnalysis] = useState(DEFAULT_ANALYSIS);
  const [profile, setProfile] = useState(DEFAULT_ANALYSIS.profile);
  const [recTab, setRecTab] = useState('improve');
  const [newSkillInput, setNewSkillInput] = useState('');

  // Workbench Job Search state
  const [activeRegion, setActiveRegion] = useState(null);
  const [otherCountryInput, setOtherCountryInput] = useState('');
  const [jobsPhase, setJobsPhase] = useState('idle'); // 'idle' | 'loading' | 'done'
  const [jobsLoadingTitle, setJobsLoadingTitle] = useState('Scanning LinkedIn, Naukri, GulfTalent & Company Portals...');
  const [jobsLoadingPct, setJobsLoadingPct] = useState(0);
  const [jobs, setJobs] = useState([]);
  const [jobsWarnings, setJobsWarnings] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(null);

  // Workbench filters & pagination
  const [maxDays, setMaxDays] = useState('any');
  const [workMode, setWorkMode] = useState('Any');
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasAnalyzedResume, setHasAnalyzedResume] = useState(false);
  const [activeRegionLabel, setActiveRegionLabel] = useState('All Regions');
  const [activeNav, setActiveNav] = useState('analyzer');
  const [mobilePopupOpen, setMobilePopupOpen] = useState(false);

  useEffect(() => {
    let active = true;
    checkHealth(geminiKey)
      .then((res) => {
        if (active) {
          setHealth({
            online: true,
            geminiConfigured: Boolean(res.gemini_configured),
            model: res.model || 'gemini-3.5-flash-lite',
          });
        }
      })
      .catch(() => {
        if (active) {
          setHealth({ online: false, geminiConfigured: false, model: 'gemini-3.5-flash-lite' });
        }
      });
    return () => {
      active = false;
    };
  }, [geminiKey]);

  useEffect(() => {
    const updateActiveSection = () => {
      const scrollMarker = window.scrollY + 130;
      const atsEl = document.getElementById('bento-ats') || document.getElementById('ats-gate-section');
      const sections = [
        { id: 'analyzer', el: document.getElementById('hero-section') },
        { id: 'ats', el: atsEl },
        { id: 'jobs', el: document.getElementById('workbench') },
        { id: 'outreach', el: document.getElementById('outreach-templates') },
        { id: 'market', el: document.getElementById('market-requirements') },
      ].filter((s) => s.el);

      let current = 'analyzer';
      for (const sec of sections) {
        const top = sec.el.getBoundingClientRect().top + window.scrollY;
        if (scrollMarker >= top) {
          current = sec.id;
        }
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40 && sections.length) {
        current = sections[sections.length - 1].id;
      }
      setActiveNav(current);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, [atsPhase]);

  const handleSaveKey = (key) => {
    setGeminiKey(key);
    if (key) sessionStorage.setItem('jp_gemini_key', key);
    else sessionStorage.removeItem('jp_gemini_key');
  };

  const runAtsScan = async (fileOverride = undefined) => {
    const targetFile = fileOverride !== undefined ? fileOverride : uploadedFile;
    if (!targetFile) {
      setAtsError('Upload your resume (PDF or DOCX) to run your ATS score.');
      document.getElementById('drop-zone')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setAtsError('');
    setAtsPhase('loading');
    setAtsProgress(0);
    setAtsStageIdx(0);
    setAtsRemSec(12);

    setTimeout(() => {
      document.getElementById('ats-gate-section')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);

    const startTime = Date.now();
    const simDurationMs = 12000;
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(94, Math.round((elapsed / simDurationMs) * 94));
      setAtsProgress(pct);
      setAtsStageIdx(Math.min(4, Math.floor((pct / 100) * 5)));
      setAtsRemSec(Math.max(1, Math.ceil((simDurationMs - elapsed) / 1000)));
    }, 180);

    try {
      const result = await analyzeResumeFile(targetFile, geminiKey);
      clearInterval(timer);
      setAtsProgress(100);
      setAtsStageIdx(4);
      setAtsRemSec(0);
      setAnalysis(result);
      setProfile(result.profile);
      setHasAnalyzedResume(true);
      setRecTab('improve');
      setTimeout(() => {
        setAtsPhase('done');
        document.getElementById('bento-ats')?.scrollIntoView({ behavior: 'smooth' });
      }, 260);
    } catch (err) {
      clearInterval(timer);
      setAtsPhase('idle');
      setAtsError(err.message || 'Resume analysis failed. Ensure FastAPI backend is running on port 8000.');
    }
  };

  const handleResumeFile = (file) => {
    if (!file) return;
    setAtsError('');
    if (!/\.(pdf|docx)$/i.test(file.name)) {
      setAtsError('Unsupported file format. Please upload a PDF or DOCX file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAtsError('File exceeds 5 MB limit. Please upload a smaller resume.');
      return;
    }
    setUploadedFile(file);
    runAtsScan(file);
  };

  const buildRegionPayload = (regionKey) => {
    if (INDIA_KEYS.has(regionKey)) {
      const cityObj = INDIA_CITY_PILLS.find((c) => c.key === regionKey);
      return {
        region: 'india',
        india_city: cityObj ? cityObj.apiCity : 'All India',
        global_countries: [],
      };
    }
    if (regionKey === 'all') {
      return {
        region: 'both',
        india_city: 'All India',
        global_countries: ['Australia', 'Canada', 'Germany', 'Netherlands', 'Singapore', 'UAE', 'UK', 'USA'],
      };
    }
    if (regionKey.startsWith('other:')) {
      const custom = regionKey.slice(6).trim();
      return {
        region: 'global',
        india_city: 'All India',
        global_countries: custom ? [custom] : ['Global'],
      };
    }
    return {
      region: 'global',
      india_city: 'All India',
      global_countries: [GLOBAL_COUNTRY_MAP[regionKey] || 'UAE'],
    };
  };

  const selectRegion = async (regionKey, labelText, workModeOverride = undefined) => {
    const modeToUse = workModeOverride !== undefined ? workModeOverride : workMode;
    setActiveRegion(regionKey);
    setActiveRegionLabel(labelText);
    setCurrentPage(1);
    setJobsPhase('loading');
    setJobsLoadingTitle(
      modeToUse === 'Remote'
        ? `Fetching live remote roles (Mercor, RemoteOK, Himalayas, Remotive) for ${labelText}...`
        : `Fetching live roles across certified ${labelText} boards & recruiter contacts...`
    );
    setJobsLoadingPct(8);
    setJobsWarnings([]);

    const startTime = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      setJobsLoadingPct(Math.min(92, Math.round(10 + (elapsed / 6500) * 82)));
    }, 150);

    try {
      const geo = buildRegionPayload(regionKey);
      const isTailored = hasAnalyzedResume && Boolean(uploadedFile);
      const payload = isTailored
        ? {
            target_titles: profile.target_titles,
            skills: profile.skills,
            job_title: profile.job_title,
            total_years_exp: Number(profile.total_years_exp) || 3,
            industry: profile.industry,
            region: geo.region,
            india_city: geo.india_city,
            global_countries: geo.global_countries,
            work_mode: modeToUse,
            freshness_days: maxDays === 'any' ? 999 : maxDays === '1h' || maxDays === '12h' ? 1 : Number(maxDays),
            has_resume: true,
          }
        : {
            target_titles: ['AI Engineer', 'Software Developer', 'Java Developer', 'Python Developer'],
            skills: ['Python', 'Java', 'AI', 'React', 'AWS', 'SQL'],
            job_title: 'AI & Software Developer',
            total_years_exp: 3,
            industry: 'Software & AI Engineering',
            region: geo.region,
            india_city: geo.india_city,
            global_countries: geo.global_countries,
            work_mode: modeToUse,
            freshness_days: maxDays === 'any' ? 999 : maxDays === '1h' || maxDays === '12h' ? 1 : Number(maxDays),
            has_resume: false,
            max_results: 10,
          };

      const res = await searchLiveJobs(payload, geminiKey);
      clearInterval(timer);
      setJobsLoadingPct(100);
      const fetchedJobs = res.jobs || [];
      setJobs(fetchedJobs);
      setJobsWarnings(res.warnings || []);
      if (fetchedJobs.length > 0) setSelectedJobId(fetchedJobs[0].id);
      setTimeout(() => {
        setJobsPhase('done');
      }, 180);
    } catch (err) {
      clearInterval(timer);
      setJobsLoadingPct(100);
      setJobsWarnings([`Live search failed (${err.message}). Ensure FastAPI backend is running on port 8000.`]);
      setJobsPhase('done');
    }
  };

  const submitOtherCountry = () => {
    const clean = otherCountryInput.trim();
    if (!clean) return;
    selectRegion(`other:${clean}`, clean);
  };

  const filteredJobs = useMemo(() => {
    return jobs
      .filter((j) => {
        const modeOk = workMode === 'Any' || j.work_mode === workMode;
        let freshOk = true;
        if (maxDays === '1h' || maxDays === '12h') {
          freshOk = j.days_ago <= 1;
        } else if (maxDays !== 'any') {
          freshOk = j.days_ago <= Number(maxDays);
        }
        return modeOk && freshOk;
      })
      .sort((a, b) => (b.match_score || 0) - (a.match_score || 0));
  }, [jobs, workMode, maxDays]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * perPage;
  const pagedJobs = filteredJobs.slice(startIdx, startIdx + perPage);

  const selectedJob = useMemo(() => {
    if (!filteredJobs.length) return null;
    return filteredJobs.find((j) => j.id === selectedJobId) || pagedJobs[0] || filteredJobs[0];
  }, [filteredJobs, pagedJobs, selectedJobId]);

  const activeRecItems = useMemo(() => {
    if (recTab === 'remove') return analysis.recommendations.what_to_remove || [];
    if (recTab === 'add') return analysis.recommendations.what_to_add || [];
    if (recTab === 'tips') return analysis.recommendations.ats_tips_and_tricks || [];
    return analysis.recommendations.what_to_improve || [];
  }, [analysis, recTab]);

  const isIndiaActive = Boolean(activeRegion && INDIA_KEYS.has(activeRegion));
  const isOtherActive = Boolean(activeRegion && (activeRegion === 'other' || activeRegion.startsWith('other:')));

  const handleAddSkill = () => {
    const v = newSkillInput.trim();
    if (v && !profile.skills.includes(v)) {
      setProfile((p) => ({ ...p, skills: [...p.skills, v] }));
      setNewSkillInput('');
    }
  };

  const exportRegionKey = isIndiaActive ? 'india' : activeRegion === 'all' ? 'both' : 'global';

  return (
    <>
      <SnowAndSantaEngine atsActive={atsPhase === 'loading'} />
      <FrostCursor />

      <div className="relative z-10 min-h-screen dot-matrix flex flex-col">
        {/* Minimal Sticky Top Nav */}
        <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
            <a href="#top" className="flex items-center shrink-0">
              <span className="font-display font-semibold text-base tracking-tight text-fg">
                Job Hunter A<span className="ai-letter-cycle">I</span>
              </span>
            </a>

            <nav className="hidden md:flex items-center gap-6 text-xs text-muted" aria-label="Primary Navigation">
              {[
                { key: 'analyzer', href: '#top', label: 'AI Analyzer' },
                { key: 'ats', href: atsPhase === 'done' ? '#bento-ats' : '#ats-gate-section', label: 'ATS Score' },
                { key: 'jobs', href: '#workbench', label: 'Live Jobs' },
                { key: 'outreach', href: '#outreach-templates', label: 'Outreach' },
                { key: 'market', href: '#market-requirements', label: 'Market Pulse' },
              ].map((item) => {
                const isAct = activeNav === item.key;
                return (
                  <a
                    key={item.key}
                    href={item.href}
                    onClick={() => setActiveNav(item.key)}
                    className={`transition-colors ${isAct ? 'text-fg font-bold' : 'text-muted font-medium hover:text-fg'}`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setApiModalOpen(true)}
                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded bg-surface border border-border hover:border-border-strong font-mono text-xs text-muted hover:text-fg transition-colors"
                title="AI & Backend Settings"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    health.online && (health.geminiConfigured || geminiKey)
                      ? 'bg-emerald'
                      : health.online
                        ? 'bg-amber'
                        : 'bg-danger'
                  }`}
                />
                <span className="hidden sm:inline">
                  {health.geminiConfigured || geminiKey ? 'Gemini Ready' : 'API Settings'}
                </span>
              </button>

              <a
                href="#workbench"
                onClick={() => setActiveNav('jobs')}
                className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded bg-fg text-bg hover:bg-fg-hover text-xs font-semibold transition-colors"
              >
                <span>Find Jobs →</span>
              </a>
            </div>
          </div>

          <nav className="md:hidden border-t border-border/70 bg-bg/95" aria-label="Mobile Section Navigation">
            <div className="max-w-7xl mx-auto px-4 h-9 flex items-center gap-4 overflow-x-auto no-scrollbar font-mono text-[11px] text-muted">
              {[
                { key: 'analyzer', href: '#top', label: 'AI Analyzer' },
                { key: 'ats', href: atsPhase === 'done' ? '#bento-ats' : '#ats-gate-section', label: 'ATS Score' },
                { key: 'jobs', href: '#workbench', label: 'Live Jobs' },
                { key: 'outreach', href: '#outreach-templates', label: 'Outreach' },
                { key: 'market', href: '#market-requirements', label: 'Market Pulse' },
              ].map((item) => {
                const isAct = activeNav === item.key;
                return (
                  <a
                    key={item.key}
                    href={item.href}
                    onClick={() => setActiveNav(item.key)}
                    className={`whitespace-nowrap shrink-0 transition-colors ${isAct ? 'text-fg font-bold' : 'text-muted font-normal hover:text-fg'}`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </div>
          </nav>
        </header>

        <main id="top" className="flex-1">
          {/* ASYMMETRIC HERO: EDITORIAL COPY + LIVE TERMINAL DROPZONE */}
          <section id="hero-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-20 lg:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Editorial Copy */}
              <div className="lg:col-span-6 flex flex-col items-start gap-5 sm:gap-6">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-surface border border-border font-mono text-xs text-muted">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald" />
                  <span>AI Resume Scanner · Live Global Jobs</span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-fg leading-none text-balance">
                  Stop getting ghosted. Let A<span className="ai-letter-cycle">I</span> hunt.
                </h1>

                <p className="text-base sm:text-lg text-muted max-w-xl leading-relaxed text-pretty">
                  Drop your PDF or DOCX. Get a line-by-line ATS score breakdown, match high-signal roles across India and global hubs, and export verified recruiter contacts to Excel.
                </p>

                {/* Dropzone + Action */}
                <div className="w-full max-w-xl flex flex-col gap-3">
                  <div
                    id="drop-zone"
                    tabIndex={0}
                    role="button"
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      if (e.dataTransfer?.files?.[0]) handleResumeFile(e.dataTransfer.files[0]);
                    }}
                    className={`rounded-md border border-dashed ${
                      dragActive ? 'border-fg bg-elevated/60' : 'border-border-strong hover:border-fg bg-surface/90'
                    } p-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 cursor-pointer transition-colors`}
                  >
                    <input
                      ref={fileInputRef}
                      id="resume-input"
                      type="file"
                      accept=".pdf,.docx"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) handleResumeFile(e.target.files[0]);
                      }}
                    />
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      <span className="material-symbols-outlined text-fg text-xl shrink-0 mt-0.5 sm:mt-0" aria-hidden="true">
                        upload_file
                      </span>
                      <div className="min-w-0 flex-1">
                        <p id="file-label" className="font-mono text-xs text-fg sm:truncate leading-snug">
                          {uploadedFile ? uploadedFile.name : 'Drag & drop your resume here'}
                        </p>
                        <p id="file-meta" className="font-mono text-xs text-subtle sm:truncate leading-snug mt-0.5 sm:mt-0">
                          {uploadedFile
                            ? `${(uploadedFile.size / 1048576).toFixed(2)} MB · ${atsPhase === 'loading' ? 'Running Gemini ATS scan...' : 'Ready'}`
                            : 'PDF or DOCX · Max 5 MB'}
                        </p>
                      </div>
                    </div>
                    <span id="drop-action-btn" className="w-full sm:w-auto text-center px-3 py-2 sm:px-2.5 sm:py-1 rounded bg-elevated border border-border font-mono text-xs text-fg shrink-0">
                      {uploadedFile ? 'Replace' : 'Browse File'}
                    </span>
                  </div>

                  {atsError && (
                    <div className="px-3.5 py-2.5 rounded border border-danger/50 bg-panel font-mono text-xs text-danger flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm">error</span>
                      <span>{atsError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                    <button
                      id="analyze-btn"
                      type="button"
                      disabled={atsPhase === 'loading'}
                      onClick={() => runAtsScan()}
                      className="h-11 sm:h-10 px-5 rounded bg-fg text-bg hover:bg-fg-hover font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                    >
                      <span>{atsPhase === 'loading' ? 'Scanning ATS...' : 'Run ATS'}</span>
                      <span className="font-mono text-xs opacity-70">↵</span>
                    </button>
                  </div>
                </div>

                {/* Certified Global Job Boards Slideshow */}
                <div className="w-full max-w-xl pt-2 flex flex-col gap-2">
                  <div className="flex items-center gap-2 font-mono text-xs text-subtle">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald" />
                    <span>CERTIFIED GLOBAL JOB BOARDS</span>
                  </div>
                  <div className="jobboard-slideshow-mask overflow-hidden w-full pointer-events-none select-none">
                    <div className="jobboard-track items-center gap-2.5 py-1">
                      {[0, 1].map((dup) => (
                        <div key={dup} className="flex items-center gap-2.5 shrink-0 pr-2.5" aria-hidden={dup === 1}>
                          {CERTIFIED_BOARDS.map((b) => (
                            <span
                              key={`${dup}-${b.name}`}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface border border-border font-mono text-xs text-fg whitespace-nowrap"
                            >
                              <span className="material-symbols-outlined text-xs text-emerald" aria-hidden="true">
                                verified
                              </span>
                              {b.name} <span className="text-subtle">· {b.region}</span>
                            </span>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Interactive Terminal / JSON Diff Card */}
              <div className="lg:col-span-6 mt-14 lg:mt-0">
                <div className="relative">
                  <CliSantaAndRoof />

                  <div className="relative z-10 rounded-lg border border-border bg-surface overflow-hidden">
                    <div className="px-4 py-2.5 border-b border-border bg-panel flex items-center justify-between">
                      <div id="cli-window-dots" className="flex items-center gap-2 cli-lights-santa">
                        <span className="cli-dot w-2.5 h-2.5 rounded-full bg-border-strong transition-colors" />
                        <span className="cli-dot w-2.5 h-2.5 rounded-full bg-border-strong transition-colors" />
                        <span className="cli-dot w-2.5 h-2.5 rounded-full bg-border-strong transition-colors" />
                        <span className="ml-2 font-mono text-xs text-subtle">jobhunter-cli — ats-engine</span>
                      </div>
                      <span
                        id="term-status"
                        className={`font-mono text-xs ${
                          atsPhase === 'loading'
                            ? 'text-amber'
                            : atsPhase === 'done'
                              ? 'text-emerald'
                              : 'text-muted'
                        }`}
                      >
                        {atsPhase === 'loading' ? 'running (live)' : atsPhase === 'done' ? 'exit 0' : 'idle'}
                      </span>
                    </div>

                    {atsPhase === 'idle' ? (
                      <div id="terminal-output" className="p-4 sm:p-5 flex flex-col gap-4">
                        <div className="flex items-center justify-between gap-2 font-mono text-xs text-subtle">
                          <span className="text-fg">How it works</span>
                          <span className="text-emerald">Gemini AI scan</span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <div className="rounded border border-border bg-panel p-2.5 flex flex-col gap-1">
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-xs text-emerald">01</span>
                              <span className="material-symbols-outlined text-base text-emerald" aria-hidden="true">upload_file</span>
                            </div>
                            <span className="font-display text-sm font-bold text-fg">Drop Resume</span>
                            <span className="font-mono text-xs text-muted">PDF / DOCX</span>
                          </div>

                          <div className="rounded border border-border bg-panel p-2.5 flex flex-col gap-1">
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-xs text-amber">02</span>
                              <span className="material-symbols-outlined text-base text-amber" aria-hidden="true">auto_awesome</span>
                            </div>
                            <span className="font-display text-sm font-bold text-fg">AI Scores It</span>
                            <span className="font-mono text-xs text-muted">ATS % &amp; Fixes</span>
                          </div>

                          <div className="rounded border border-border bg-panel p-2.5 flex flex-col gap-1">
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-xs text-fg">03</span>
                              <span className="material-symbols-outlined text-base text-fg" aria-hidden="true">work</span>
                            </div>
                            <span className="font-display text-sm font-bold text-fg">Get Matched</span>
                            <span className="font-mono text-xs text-muted">Jobs + HR Info</span>
                          </div>

                          <div className="rounded border border-border bg-panel p-2.5 flex flex-col gap-1">
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-xs text-emerald">04</span>
                              <span className="material-symbols-outlined text-base text-emerald" aria-hidden="true">send</span>
                            </div>
                            <span className="font-display text-sm font-bold text-fg">Apply</span>
                            <span className="font-mono text-xs text-muted">Direct + DM</span>
                          </div>
                        </div>

                        <div className="rounded border border-border bg-panel/60 px-3 py-2 flex items-center justify-between gap-2 font-mono text-xs text-muted">
                          <span>Drop resume → AI ATS Score → AI job search → Apply</span>
                          <span className="text-emerald shrink-0">Ready</span>
                        </div>
                      </div>
                    ) : (
                      <pre id="terminal-output" className="p-4 sm:p-5 font-mono text-xs text-muted leading-relaxed whitespace-pre-wrap overflow-x-auto">
                        <span className="text-fg">$ jobhunter analyze</span> --file &quot;{uploadedFile ? uploadedFile.name : analysis.filename}&quot;{'\n'}
                        <span className="text-emerald">[ok]</span> parsed layout &amp; text layers{'\n'}
                        {atsStageIdx >= 1 && (
                          <>
                            <span className="text-emerald">[ok]</span> role: {profile.job_title} ({profile.total_years_exp} yrs){'\n'}
                          </>
                        )}
                        {atsStageIdx >= 2 && (
                          <>
                            <span className="text-emerald">[ok]</span> extracted stack: {profile.skills.slice(0, 6).join(', ')}{'\n'}
                          </>
                        )}
                        {atsStageIdx >= 3 && (
                          <>
                            <span className="text-amber">[tips]</span> {analysis.recommendations.what_to_improve.length} improvements · {(analysis.recommendations.ats_tips_and_tricks || []).length} ATS tricks{'\n'}
                          </>
                        )}
                        {atsPhase === 'done' && (
                          <>
                            {'\n'}
                            <span className="text-fg">┌──────────────────────────────────────────────────┐</span>{'\n'}
                            <span className="text-fg">│  ATS_SCORE: {String(analysis.overall_score).padStart(2, ' ')}/100   MODE: {analysis.mode === 'live_ai' ? 'GEMINI_LIVE    ' : 'DEMO_FALLBACK  '} │</span>{'\n'}
                            <span className="text-fg">└──────────────────────────────────────────────────┘</span>{'\n'}
                            <span className="text-subtle">→ Select a region below to fetch live matching roles.</span>
                          </>
                        )}
                      </pre>
                    )}
                  </div>

                  <div id="cli-gift-layer" className="absolute inset-0 z-30 pointer-events-none overflow-visible" aria-hidden="true" />
                </div>
              </div>
            </div>
          </section>

          {/* ATS IDLE GATE / LOADING PANEL */}
          {atsPhase !== 'done' && (
            <section id="ats-gate-section" className="scroll-mt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-border">
              {atsPhase === 'idle' ? (
                <div id="ats-idle-gate" className="rounded-lg border border-border bg-surface p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div className="flex flex-col gap-1.5">
                    <span className="font-mono text-xs uppercase tracking-wider text-subtle">01 / ATS Score · Locked</span>
                    <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-fg">
                      Run ATS to unlock your resume score &amp; breakdown
                    </h2>
                    <p className="text-sm text-muted max-w-xl">
                      Upload your PDF or DOCX resume above to unlock your personalized Gemini ATS score, section breakdown, and keyword fixes.
                    </p>
                  </div>
                  <button
                    id="gate-analyze-btn"
                    type="button"
                    onClick={() => runAtsScan()}
                    className="w-full sm:w-auto h-10 px-5 rounded bg-fg text-bg hover:bg-fg-hover font-semibold text-sm inline-flex items-center justify-center gap-2 shrink-0 transition-colors"
                  >
                    <span>{uploadedFile ? 'Run ATS (AI)' : 'Upload Resume for ATS'}</span>
                    <span className="font-mono text-xs opacity-70">{uploadedFile ? '↵' : '↑'}</span>
                  </button>
                </div>
              ) : (
                <div id="ats-loading-panel" className="rounded-lg border border-border-strong bg-surface overflow-hidden">
                  <div className="px-5 py-3 border-b border-border bg-panel flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 font-mono text-xs">
                      <span className="w-2 h-2 rounded-full bg-emerald animate-ping" />
                      <span className="text-fg font-semibold">ATS_ENGINE::v2.4</span>
                      <span className="text-subtle hidden sm:inline">·</span>
                      <span className="text-muted hidden sm:inline">GEMINI_AST_PIPELINE</span>
                    </div>
                    <div className="flex items-center gap-2.5 font-mono text-xs">
                      <span id="ats-timer" className="px-2.5 py-0.5 rounded bg-elevated border border-border text-fg tabular-nums">
                        {atsRemSec}s remaining
                      </span>
                      <span id="ats-pct" className="text-emerald font-semibold tabular-nums">{atsProgress}%</span>
                    </div>
                  </div>

                  <div className="p-5 sm:p-7 flex flex-col gap-5">
                    <div className="flex flex-col gap-1">
                      <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-fg">
                        Running deep ATS compatibility scan...
                      </h2>
                      <p id="ats-stage-label" className="font-mono text-xs text-muted">
                        {ATS_STAGES[atsStageIdx]}
                      </p>
                    </div>

                    <div className="h-2 rounded-full bg-elevated overflow-hidden border border-border">
                      <div
                        id="ats-progress-bar"
                        className="h-full bg-emerald transition-all duration-200"
                        style={{ width: `${atsProgress}%` }}
                      />
                    </div>

                    <div id="ats-stages-list" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 font-mono text-xs">
                      {ATS_STAGE_LABELS.map((label, idx) => {
                        const done = idx < atsStageIdx;
                        const curr = idx === atsStageIdx;
                        return (
                          <div
                            key={label}
                            className={`ats-stage-item px-3 py-2.5 rounded border flex items-center gap-2 ${
                              done
                                ? 'border-border bg-emerald-bg text-emerald'
                                : curr
                                  ? 'border-border-strong bg-elevated text-fg'
                                  : 'border-border bg-panel text-subtle'
                            }`}
                          >
                            <span
                              className={`stage-dot w-1.5 h-1.5 rounded-full shrink-0 ${
                                done ? 'bg-emerald' : curr ? 'bg-amber animate-pulse' : 'bg-border-strong'
                              }`}
                            />
                            <span className="truncate">{label}</span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs">
                      <div className="px-3.5 py-2.5 rounded bg-panel border border-border flex flex-col gap-0.5">
                        <span className="text-subtle">TOKENS_PARSED</span>
                        <span className="text-fg font-semibold tabular-nums">
                          {Math.round((atsProgress / 100) * 1482).toLocaleString()}
                        </span>
                      </div>
                      <div className="px-3.5 py-2.5 rounded bg-panel border border-border flex flex-col gap-0.5">
                        <span className="text-subtle">SECTIONS_MAPPED</span>
                        <span className="text-fg font-semibold tabular-nums">
                          {Math.min(6, Math.ceil((atsProgress / 100) * 6))} / 6
                        </span>
                      </div>
                      <div className="px-3.5 py-2.5 rounded bg-panel border border-border flex flex-col gap-0.5">
                        <span className="text-subtle">SKILLS_INDEXED</span>
                        <span className="text-emerald font-semibold tabular-nums">
                          {Math.min(profile.skills.length, Math.round((atsProgress / 100) * profile.skills.length))}
                        </span>
                      </div>
                      <div className="px-3.5 py-2.5 rounded bg-panel border border-border flex flex-col gap-0.5">
                        <span className="text-subtle">SCORE_CONVERGENCE</span>
                        <span className="text-amber font-semibold tabular-nums">
                          {atsProgress < 35 ? '-- / 100' : `${Math.min(analysis.overall_score, Math.round(52 + ((atsProgress - 35) / 65) * 32))} / 100`}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* BENTO GRID: ATS SCORE + RECOMMENDATIONS + EDITABLE PROFILE */}
          {atsPhase === 'done' && (
            <section id="bento-ats" className="scroll-mt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-border">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs uppercase tracking-wider text-subtle">01 / Diagnostics</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-bg border border-border font-mono text-[11px] text-emerald">
                      {analysis.mode === 'live_ai' ? 'Gemini AI Live' : 'Sample / Local'}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-fg mt-1">
                    ATS Breakdown &amp; Extracted Stack
                  </h2>
                </div>
                <button
                  id="download-txt-btn"
                  type="button"
                  onClick={() => downloadAnalysisReport(analysis)}
                  className="h-8 px-3 rounded bg-elevated border border-border hover:border-border-strong text-xs font-medium text-fg"
                >
                  Download Analysis (.txt)
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Bento 1: ATS Score Card */}
                <div className="lg:col-span-5 rounded-lg border border-border bg-surface p-6 flex flex-col justify-between gap-6">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <span className="font-mono text-xs text-subtle uppercase">Overall Score</span>
                        <div className="flex items-baseline gap-1.5 mt-1">
                          <span id="ats-score-val" className="font-display text-5xl font-bold tracking-tight text-fg tabular-nums">
                            {analysis.overall_score}
                          </span>
                          <span className="font-mono text-sm text-subtle">/100</span>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded bg-emerald-bg text-emerald font-mono text-xs border border-border">
                        {analysis.readiness_label}
                      </span>
                    </div>
                    <p className="text-xs text-muted mt-3 leading-relaxed">{analysis.readiness_summary}</p>
                  </div>

                  <div className="flex flex-col gap-3.5">
                    {[
                      ['Formatting', analysis.categories.formatting],
                      ['Keyword Density', analysis.categories.keywords],
                      ['Skills Relevance', analysis.categories.skills],
                      ['Experience Clarity', analysis.categories.experience],
                    ].map(([label, cat]) => (
                      <div key={label} className="flex flex-col gap-1">
                        <div className="flex justify-between font-mono text-xs">
                          <span className="text-muted">{label}</span>
                          <span className={`${scoreColorClass(cat.score)} tabular-nums`}>{cat.score}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-elevated overflow-hidden">
                          <div
                            className={`h-full ${barBgClass(cat.score)} rounded-full`}
                            style={{ width: `${cat.score}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bento 2: Improve / Remove / Add / Tips + Editable Skills */}
                <div className="lg:col-span-7 rounded-lg border border-border bg-surface p-6 flex flex-col justify-between gap-6">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-subtle uppercase">Actionable Diff &amp; Tips</span>
                      <div className="flex flex-wrap items-center bg-panel border border-border rounded p-0.5">
                        {[
                          ['improve', 'Improve'],
                          ['remove', 'Remove'],
                          ['add', 'Add'],
                          ['tips', 'Tips & Tricks'],
                        ].map(([key, label]) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setRecTab(key)}
                            className={`rec-tab px-3 py-1 rounded text-xs font-medium transition-colors ${
                              recTab === key ? 'bg-elevated text-fg' : 'text-muted hover:text-fg'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <ul id="rec-list" className="flex flex-col gap-2 text-sm text-muted list-disc pl-5">
                      {activeRecItems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Extracted Profile Metadata + Editable Skills Strip */}
                  <div className="pt-4 border-t border-border flex flex-col gap-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-xs">
                      <div className="px-3 py-2 rounded bg-panel border border-border truncate">
                        <span className="text-subtle">Role: </span>
                        <span className="text-fg">{profile.job_title}</span>
                      </div>
                      <div className="px-3 py-2 rounded bg-panel border border-border truncate">
                        <span className="text-subtle">Exp: </span>
                        <span className="text-fg">{profile.total_years_exp} yrs ({profile.preferred_exp_range})</span>
                      </div>
                      <div className="px-3 py-2 rounded bg-panel border border-border truncate">
                        <span className="text-subtle">Targets: </span>
                        <span className="text-emerald">{profile.target_titles.slice(0, 2).join(', ')}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-subtle uppercase">Extracted Skills (Editable)</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          id="new-skill-input"
                          type="text"
                          value={newSkillInput}
                          onChange={(e) => setNewSkillInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                          placeholder="Add skill..."
                          className="h-7 px-2.5 rounded bg-panel border border-border text-xs text-fg focus:ring-0 focus:outline-none"
                        />
                        <button
                          id="add-skill-btn"
                          type="button"
                          onClick={handleAddSkill}
                          className="h-7 px-2.5 rounded bg-elevated border border-border text-xs text-fg hover:border-border-strong"
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                    <div id="skills-container" className="flex flex-wrap gap-1.5">
                      {profile.skills.map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-elevated border border-border font-mono text-xs text-fg"
                        >
                          <span>{s}</span>
                          <button
                            type="button"
                            aria-label={`Remove ${s}`}
                            onClick={() =>
                              setProfile((p) => ({
                                ...p,
                                skills: p.skills.filter((sk) => sk !== s),
                              }))
                            }
                            className="text-subtle hover:text-fg"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* LIVE JOB DISCOVERY & RECRUITER INTELLIGENCE */}
          <section id="workbench" className="scroll-mt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-border">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
              <div>
                <span className="font-mono text-xs uppercase tracking-wider text-subtle">02 / Live Discovery</span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-fg mt-1">
                  Matched Roles &amp; Recruiter Contacts
                </h2>
              </div>

              <div className="w-full sm:w-auto grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                <select
                  id="filter-freshness"
                  aria-label="Filter by job freshness"
                  value={maxDays}
                  onChange={(e) => {
                    setMaxDays(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="rounded bg-surface border border-border text-xs text-fg px-3 py-2 sm:py-1.5 focus:ring-0"
                >
                  <option value="any">Posted: Any Time</option>
                  <option value="1h">1h ago</option>
                  <option value="12h">12hr ago</option>
                  <option value="1">Last 24 Hours</option>
                  <option value="3">Last 3 Days</option>
                  <option value="7">Last 7 Days</option>
                  <option value="14">Last 14 Days</option>
                </select>
                <select
                  id="filter-workmode"
                  aria-label="Filter by work mode"
                  value={workMode}
                  onChange={(e) => {
                    const nextMode = e.target.value;
                    setWorkMode(nextMode);
                    setCurrentPage(1);
                    if (nextMode === 'Remote' || activeRegion) {
                      selectRegion(activeRegion || 'all', activeRegion ? activeRegionLabel : 'Remote Global', nextMode);
                    }
                  }}
                  className="rounded bg-surface border border-border text-xs text-fg px-3 py-2 sm:py-1.5 focus:ring-0"
                >
                  <option value="Any">Any Work Mode</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                </select>
                <select
                  id="filter-per-page"
                  aria-label="Jobs per page"
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="rounded bg-surface border border-border text-xs text-fg px-3 py-2 sm:py-1.5 focus:ring-0"
                >
                  <option value={10}>Rows: 10</option>
                  <option value={15}>Rows: 15</option>
                  <option value={20}>Rows: 20</option>
                  <option value={25}>Rows: 25</option>
                </select>
                <button
                  id="export-xlsx-btn"
                  type="button"
                  disabled={filteredJobs.length === 0}
                  onClick={() => downloadExcelReport(filteredJobs, { region: exportRegionKey, workMode, freshnessDays: maxDays === 'any' ? 999 : maxDays })}
                  className="h-9 sm:h-8 px-3.5 rounded bg-fg text-bg hover:bg-fg-hover font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">table_view</span>
                  <span className="sm:hidden">Excel (.xlsx)</span>
                  <span className="hidden sm:inline">Download Excel (.xlsx)</span>
                </button>
                <button
                  id="export-csv-btn"
                  type="button"
                  disabled={filteredJobs.length === 0}
                  onClick={() => downloadCsvReport(filteredJobs)}
                  className="col-span-2 sm:col-span-1 h-9 sm:h-8 px-3 rounded bg-elevated border border-border hover:border-border-strong text-xs font-medium text-fg inline-flex items-center justify-center disabled:opacity-50"
                >
                  CSV
                </button>
              </div>
            </div>

            {/* Region / City Selector Pills */}
            <div className="mb-6 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-subtle">Select target region or hub to fetch live roles:</span>
                <span className="sm:hidden font-mono text-xs text-subtle shrink-0 whitespace-nowrap">Swipe →</span>
              </div>

              <div id="region-pills" className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto sm:overflow-visible no-scrollbar pb-1 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0">
                {REGION_PILLS.map((pill) => {
                  const active =
                    pill.key === activeRegion ||
                    (pill.key === 'india' && isIndiaActive) ||
                    (pill.key === 'other' && isOtherActive);
                  return (
                    <button
                      key={pill.key}
                      type="button"
                      data-region={pill.key}
                      onClick={() => {
                        if (pill.key === 'other') {
                          setActiveRegion('other');
                        } else {
                          selectRegion(pill.key, pill.label);
                        }
                      }}
                      className={
                        active
                          ? 'region-pill shrink-0 px-3 py-2 sm:py-1.5 rounded bg-[#FFFFFF] text-[#000000] border border-[#FFFFFF] font-mono text-xs font-semibold transition-colors'
                          : 'region-pill shrink-0 px-3 py-2 sm:py-1.5 rounded bg-surface border border-border hover:border-border-strong font-mono text-xs text-muted hover:text-fg transition-colors'
                      }
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              {isIndiaActive && (
                <div id="india-cities-row" className="pt-2 border-t border-border/60 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-subtle mr-1">India Hubs:</span>
                  {INDIA_CITY_PILLS.map((city) => {
                    const active = city.key === activeRegion;
                    return (
                      <button
                        key={city.key}
                        type="button"
                        data-region={city.key}
                        onClick={() => selectRegion(city.key, city.label)}
                        className={
                          active
                            ? 'region-pill india-city-pill shrink-0 px-2.5 py-1 rounded bg-[#FFFFFF] text-[#000000] border border-[#FFFFFF] font-mono text-xs font-semibold transition-colors'
                            : 'region-pill india-city-pill shrink-0 px-2.5 py-1 rounded bg-surface border border-border hover:border-border-strong font-mono text-xs text-muted hover:text-fg transition-colors'
                        }
                      >
                        {city.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {isOtherActive && (
                <div id="other-country-row" className="pt-2 border-t border-border/60 flex flex-wrap items-center gap-2">
                  <label htmlFor="other-country-input" className="font-mono text-xs text-subtle">
                    Specify country:
                  </label>
                  <input
                    id="other-country-input"
                    type="text"
                    value={otherCountryInput}
                    onChange={(e) => setOtherCountryInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        submitOtherCountry();
                      }
                    }}
                    placeholder="e.g. Canada, Japan, Australia, Ireland..."
                    className="h-8 w-64 max-w-full px-3 rounded bg-surface border border-border text-xs text-fg placeholder:text-subtle focus:border-border-strong focus:ring-0 focus:outline-none"
                  />
                  <button
                    id="other-country-btn"
                    type="button"
                    onClick={submitOtherCountry}
                    className="h-8 px-3.5 rounded bg-fg text-bg hover:bg-fg-hover font-mono text-xs font-semibold transition-colors"
                  >
                    Scan Country →
                  </button>
                </div>
              )}
            </div>

            {!hasAnalyzedResume && jobsPhase !== 'idle' && (
              <div id="no-resume-banner" className="mb-4 px-4 py-3 rounded border border-emerald/40 bg-emerald-bg/40 font-mono text-xs text-fg flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald shrink-0" />
                  <span>
                    Upload your resume above to tailor and filter job roles to your exact skills &amp; experience. Showing up to 10 trending AI, Software, Java &amp; Python roles for now.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => document.getElementById('drop-zone')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                  className="px-2.5 py-1 rounded bg-fg text-bg font-semibold text-xs shrink-0 hover:bg-fg-hover transition-colors"
                >
                  Upload Resume ↑
                </button>
              </div>
            )}

            {jobsWarnings.length > 0 && (
              <div className="mb-4 px-4 py-2.5 rounded border border-amber/40 bg-panel font-mono text-xs text-amber">
                {jobsWarnings.join(' ')}
              </div>
            )}

            {/* Idle Gate */}
            {jobsPhase === 'idle' && (
              <div id="jobs-idle-gate" className="rounded-lg border border-border bg-surface p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-xs text-subtle uppercase">Feed Idle</span>
                  <p className="text-sm text-muted">
                    Choose a region above (e.g. <span className="text-fg font-mono">All Regions</span>,{' '}
                    <span className="text-fg font-mono">Australia</span>, <span className="text-fg font-mono">Canada</span>,{' '}
                    <span className="text-fg font-mono">India</span>, <span className="text-fg font-mono">UAE</span>, or{' '}
                    <span className="text-fg font-mono">Other</span>) to scan certified live job feeds and HR contacts.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => selectRegion('all', 'All Regions')}
                  className="region-quick-btn h-9 px-4 rounded bg-elevated border border-border hover:border-border-strong font-mono text-xs text-fg shrink-0 transition-colors"
                >
                  Scan All Regions →
                </button>
              </div>
            )}

            {/* Job Search Loading Panel */}
            {jobsPhase === 'loading' && (
              <div id="jobs-loading-panel" className="rounded-lg border border-border bg-surface p-6 flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald animate-pulse" />
                    <span id="jobs-loading-title" className="font-mono text-xs text-fg">
                      {jobsLoadingTitle}
                    </span>
                  </div>
                  <span id="jobs-loading-pct" className="font-mono text-xs text-emerald tabular-nums">
                    {jobsLoadingPct}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-elevated overflow-hidden border border-border">
                  <div
                    id="jobs-loading-bar"
                    className="h-full bg-emerald transition-all duration-200"
                    style={{ width: `${jobsLoadingPct}%` }}
                  />
                </div>
                <div className="grid grid-cols-1 gap-2.5">
                  <div className="h-16 rounded bg-panel border border-border animate-pulse" />
                  <div className="h-16 rounded bg-panel border border-border animate-pulse" />
                  <div className="h-16 rounded bg-panel border border-border animate-pulse" />
                </div>
              </div>
            )}

            {/* Master-Detail Split */}
            {jobsPhase === 'done' && (
              <>
                {activeRegion === 'singapore' && (
                  <div className="mb-3 px-3.5 py-2.5 rounded-lg border border-border bg-surface flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                    <span className="text-muted">
                      Live Singapore results from MyCareersFuture SG, Randstad SG, Jobicy &amp; LinkedIn (JobStreet blocks automated server crawls via Cloudflare).
                    </span>
                    <a
                      href={`https://sg.jobstreet.com/jobs?keywords=${encodeURIComponent(hasAnalyzedResume ? (profile.target_titles[0] || profile.job_title || 'software engineer') : 'software engineer')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded bg-elevated border border-border hover:border-emerald text-emerald inline-flex items-center gap-1 shrink-0 transition-colors"
                    >
                      <span>Open JobStreet SG</span>
                      <span className="material-symbols-outlined text-xs" aria-hidden="true">open_in_new</span>
                    </a>
                  </div>
                )}

                {/* Mobile Download Jobs Bar */}
                <div id="mobile-export-bar" className="lg:hidden mb-3 rounded-lg border border-border bg-surface p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-fg font-semibold tabular-nums">
                      {filteredJobs.length} {filteredJobs.length === 1 ? 'role' : 'roles'} ready
                    </p>
                    <p className="font-mono text-[11px] text-subtle truncate">
                      Tap a job card for HR contact details
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      id="mobile-export-xlsx-btn"
                      type="button"
                      disabled={filteredJobs.length === 0}
                      onClick={() => downloadExcelReport(filteredJobs, { region: exportRegionKey, workMode, freshnessDays: maxDays === 'any' ? 999 : maxDays })}
                      className="h-9 px-3 rounded bg-fg text-bg hover:bg-fg-hover font-semibold text-xs inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-sm" aria-hidden="true">download</span>
                      <span>Download Jobs (.xlsx)</span>
                    </button>
                    <button
                      id="mobile-export-csv-btn"
                      type="button"
                      disabled={filteredJobs.length === 0}
                      onClick={() => downloadCsvReport(filteredJobs)}
                      className="h-9 px-2.5 rounded bg-elevated border border-border hover:border-border-strong font-mono text-xs text-fg disabled:opacity-50"
                    >
                      CSV
                    </button>
                  </div>
                </div>

                <div id="workbench-split" className="grid grid-cols-1 lg:grid-cols-12 border border-border rounded-lg overflow-hidden bg-surface">
                  <div className="lg:col-span-7 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-border">
                    <div id="jobs-list" className="divide-y divide-border">
                      {pagedJobs.length === 0 ? (
                        <div className="p-8 text-center text-muted text-sm">
                          No matching roles for selected filters. Try switching to All Regions or Posted: Any Time.
                        </div>
                      ) : (
                        pagedJobs.map((j) => {
                          const isSel = selectedJob?.id === j.id;
                          return (
                            <button
                              key={j.id}
                              type="button"
                              onClick={() => {
                                setSelectedJobId(j.id);
                                if (window.innerWidth < 1024) {
                                  setMobilePopupOpen(true);
                                }
                              }}
                              className={`job-item w-full text-left px-5 py-4 flex items-center justify-between gap-4 transition-colors ${
                                isSel
                                  ? 'bg-elevated border-l-2 border-l-fg'
                                : 'hover:bg-panel border-l-2 border-l-transparent'
                            }`}
                          >
                            <div className="min-w-0 flex flex-col gap-1">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs text-subtle">{j.id}</span>
                                <span className="font-semibold text-sm text-fg truncate">{j.title}</span>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                                <span>{j.company}</span>
                                <span className="text-subtle">·</span>
                                <span>{j.location}</span>
                                <span className="text-subtle">·</span>
                                <span>{j.work_mode}</span>
                                <span className="text-subtle">·</span>
                                <span className="font-mono text-fg">{j.salary}</span>
                                {j.recruiter?.name && j.recruiter.name !== 'Talent Acquisition Team' && (
                                  <>
                                    <span className="text-subtle">·</span>
                                    <span className="font-mono text-emerald">HR: {j.recruiter.name}</span>
                                  </>
                                )}
                              </div>
                            </div>
                            <div className="flex flex-col items-end shrink-0 gap-0.5">
                              <span className="font-mono text-xs font-semibold text-emerald tabular-nums">
                                {j.match_score}%
                              </span>
                              <span className="font-mono text-xs text-subtle tabular-nums">{j.posted_text}</span>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>

                  <div id="jobs-pagination" className="px-5 py-3 border-t border-border bg-panel/60 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-muted">
                    <span className="tabular-nums">
                      Showing {filteredJobs.length === 0 ? 0 : startIdx + 1}–{Math.min(filteredJobs.length, startIdx + pagedJobs.length)} of {filteredJobs.length} roles ({perPage}/page)
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        className="px-2.5 py-1 rounded bg-surface border border-border text-fg disabled:opacity-40 hover:border-border-strong transition-colors"
                      >
                        ← Prev
                      </button>
                      <span className="tabular-nums text-subtle">
                        {safePage} / {totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={safePage >= totalPages}
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        className="px-2.5 py-1 rounded bg-surface border border-border text-fg disabled:opacity-40 hover:border-border-strong transition-colors"
                      >
                        Next →
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Recruiter Inspector */}
                <aside id="recruiter-panel" className="lg:col-span-5 bg-panel/70 p-6 flex flex-col gap-5">
                  {!selectedJob ? (
                    <p className="text-muted text-sm">Select a role to view recruiter details.</p>
                  ) : (
                    <RecruiterDetailsBody job={selectedJob} />
                  )}
                </aside>
                </div>
              </>
            )}
          </section>

          <OutreachAndMarket />
        </main>

        <FooterSantaAndRoof />
      </div>

      <ApiKeyModal
        isOpen={apiModalOpen}
        onClose={() => setApiModalOpen(false)}
        apiKey={geminiKey}
        onSaveKey={handleSaveKey}
        health={health}
      />

      {/* Mobile Recruiter Contact Details Popup */}
      {mobilePopupOpen && selectedJob && (
        <div
          id="mobile-recruiter-modal"
          className="lg:hidden fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Recruiter Contact Details"
          onClick={() => setMobilePopupOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-xl border border-border-strong bg-surface p-5 flex flex-col gap-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-emerald">
                Recruiter &amp; Role Details
              </span>
              <button
                id="mobile-recruiter-close"
                type="button"
                aria-label="Close popup"
                onClick={() => setMobilePopupOpen(false)}
                className="w-7 h-7 rounded bg-elevated border border-border text-muted hover:text-fg inline-flex items-center justify-center font-mono text-xs"
              >
                ×
              </button>
            </div>

            <RecruiterDetailsBody job={selectedJob} />

            <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
              <button
                id="popup-export-all-link"
                type="button"
                disabled={filteredJobs.length === 0}
                onClick={() => downloadExcelReport(filteredJobs, { region: exportRegionKey, workMode, freshnessDays: maxDays === 'any' ? 999 : maxDays })}
                className="font-mono text-xs text-emerald hover:underline inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-sm" aria-hidden="true">download</span>
                <span>Export all jobs list (.xlsx)</span>
              </button>
              <button
                type="button"
                disabled={filteredJobs.length === 0}
                onClick={() => downloadCsvReport(filteredJobs)}
                className="font-mono text-xs text-muted hover:text-fg underline disabled:opacity-50"
              >
                Export CSV
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
