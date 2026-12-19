import { useState } from 'react';
import { MARKET_VOICES, OUTREACH_TEMPLATES } from '../data/defaults';

export default function OutreachAndMarket() {
  const [copiedId, setCopiedId] = useState('');

  const handleCopy = async (id, text) => {
    let ok = false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch {
        ok = false;
      }
    }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:0;left:0;width:2em;height:2em;opacity:0;';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? '' : prev)), 2200);
    }
  };

  return (
    <>
      {/* 03 / HR & LINKEDIN OUTREACH SHOWCASE TEMPLATES */}
      <section id="outreach-templates" className="scroll-mt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 border-t border-border">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end justify-between gap-2 sm:gap-4 mb-5 sm:mb-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-subtle">03 / Outreach Playbook</span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-fg mt-1">
              HR &amp; LinkedIn Outreach Templates
            </h2>
          </div>
          <p className="text-xs font-mono text-muted">
            Click copy on any script and replace <span className="text-fg">[bracketed]</span> fields before sending.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {OUTREACH_TEMPLATES.map((tpl, idx) => {
            const isCopied = copiedId === tpl.id;
            return (
              <article
                key={tpl.id}
                className={`min-w-0 ${
                  idx === 2 ? 'md:col-span-2 lg:col-span-1' : ''
                } rounded-lg border border-border bg-surface p-4 sm:p-5 flex flex-col justify-between gap-4`}
              >
                <div className="flex flex-col gap-3 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2 py-0.5 rounded bg-elevated border border-border font-mono text-xs ${tpl.badgeColor}`}>
                      {tpl.badge}
                    </span>
                    <span className="font-mono text-xs text-subtle">{tpl.num}</span>
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-fg">{tpl.title}</h3>
                    <p className="text-xs text-muted mt-0.5">{tpl.subtitle}</p>
                  </div>
                  <pre className="rounded border border-border bg-panel p-3 sm:p-3.5 font-mono text-xs text-muted leading-relaxed whitespace-pre-wrap break-words">
                    {tpl.body}
                  </pre>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(tpl.id, tpl.body)}
                  className={`copy-tpl-btn w-full h-10 sm:h-9 px-3.5 rounded border text-xs font-mono font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
                    isCopied
                      ? 'border-emerald text-emerald bg-emerald-bg'
                      : 'bg-elevated border-border hover:border-border-strong text-fg'
                  }`}
                >
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">
                    {isCopied ? 'check' : 'content_copy'}
                  </span>
                  <span className="copy-label">{isCopied ? 'Copied to Clipboard' : tpl.cta}</span>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* 04 / CURRENT MARKET REQUIREMENTS & INDUSTRY PULSE SLIDESHOW */}
      <section id="market-requirements" className="scroll-mt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-border">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-subtle">
              04 / Current Market Requirements
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-fg mt-1">
              What Hiring Teams Actually Demand
            </h2>
            <p className="text-sm text-muted mt-1 max-w-2xl">
              Top technical signals from 2026 hiring loops—plus what tech CEOs, viral engineers, and creators are saying about AI jobs, layoffs, and new opportunities.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded bg-surface border border-border font-mono text-xs text-emerald">
            2026 Hiring Signals · Live Pulse
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-lg border border-border bg-surface p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-emerald">01 · AI-Native Stack</span>
              <span className="px-2 py-0.5 rounded bg-emerald-bg border border-border font-mono text-xs text-emerald">
                +74% YoY
              </span>
            </div>
            <h3 className="font-display text-base font-bold text-fg">LLM, RAG &amp; Eval Pipelines</h3>
            <p className="text-xs text-muted leading-relaxed">
              Production Python, vector retrieval, agent debugging, and automated evaluation suites—not just prompt wrappers.
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-amber">02 · Cloud &amp; Infra</span>
              <span className="px-2 py-0.5 rounded bg-elevated border border-border font-mono text-xs text-fg">
                Core
              </span>
            </div>
            <h3 className="font-display text-base font-bold text-fg">Kubernetes, IaC &amp; NetOps</h3>
            <p className="text-xs text-muted leading-relaxed text-balance">
              Terraform, Ansible, BGP/SD-WAN, multi-region resilience, and full-stack observability for AI-scale traffic.
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-fg">03 · Security &amp; Trust</span>
              <span className="px-2 py-0.5 rounded bg-elevated border border-border font-mono text-xs text-amber">
                Zero-Trust
              </span>
            </div>
            <h3 className="font-display text-base font-bold text-fg">Runtime Governance</h3>
            <p className="text-xs text-muted leading-relaxed">
              Prompt-injection defense, SOC 2 / AI Act compliance, IAM hardening, and Palo Alto / Cisco ISE segmentation.
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-emerald">04 · Product Ownership</span>
              <span className="px-2 py-0.5 rounded bg-elevated border border-border font-mono text-xs text-fg">
                FDE / SWE
              </span>
            </div>
            <h3 className="font-display text-base font-bold text-fg">Review, Refactor &amp; Ship</h3>
            <p className="text-xs text-muted leading-relaxed">
              Treat AI like a junior dev: own system design, latency budgets, and quantified SLA impact end to end.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-2 mb-3">
          <div className="flex items-center gap-2 font-mono text-[11px] sm:text-xs text-subtle">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald shrink-0" />
            <span>VOICES ON AI JOBS, LAYOFFS &amp; HIRING</span>
          </div>
          <span className="font-mono text-[11px] sm:text-xs text-subtle pl-3.5 sm:pl-0">
            X.com · LinkedIn · YouTube · Instagram
          </span>
        </div>

        <div className="jobboard-slideshow-mask overflow-hidden w-full pointer-events-none select-none">
          <div className="market-track items-stretch gap-4 py-1">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-stretch gap-4 shrink-0 pr-4" aria-hidden={dup === 1}>
                {MARKET_VOICES.map((v) => (
                  <article
                    key={`${dup}-${v.author}`}
                    className="w-[300px] sm:w-[340px] shrink-0 rounded-lg border border-border bg-surface p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2 py-0.5 rounded bg-elevated border border-border font-mono text-xs ${v.badgeClass}`}>
                        {v.badge}
                      </span>
                      <span className={`font-mono text-xs ${v.tagClass}`}>{v.tag}</span>
                    </div>
                    <p className="text-xs text-muted leading-relaxed">{v.quote}</p>
                    <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
                      <span className="font-display text-xs font-bold text-fg">{v.author}</span>
                      <span className="font-mono text-xs text-subtle">{v.role}</span>
                    </div>
                  </article>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
