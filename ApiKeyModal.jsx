import { useState } from 'react';

export default function ApiKeyModal({ isOpen, onClose, apiKey, onSaveKey, health }) {
  const [draft, setDraft] = useState(apiKey || '');

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-bg/85 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-modal-title"
    >
      <div className="w-full max-w-lg rounded-lg bg-surface text-fg border border-border-strong p-6 flex flex-col gap-4">
        <header className="flex items-start justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-subtle uppercase">Config // Gemini Engine</span>
            <h2 id="api-modal-title" className="font-display text-lg font-bold mt-0.5">
              AI &amp; Backend Connection
            </h2>
            <p className="text-xs text-muted mt-1">
              Configure your Google Gemini API key for live ATS analysis and multi-board job matching.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="w-8 h-8 rounded bg-elevated border border-border flex items-center justify-center hover:border-border-strong"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </header>

        <div className="rounded border border-border bg-panel divide-y divide-border font-mono text-xs">
          <div className="px-3.5 py-2.5 flex items-center justify-between">
            <span className="text-subtle">FastAPI Backend</span>
            <span className={health.online ? 'text-emerald' : 'text-amber'}>
              {health.online ? 'Connected (OK)' : 'Offline'}
            </span>
          </div>
          <div className="px-3.5 py-2.5 flex items-center justify-between">
            <span className="text-subtle">Gemini AI Status</span>
            <span className={health.geminiConfigured || apiKey ? 'text-emerald' : 'text-amber'}>
              {health.geminiConfigured
                ? `Active (${health.model || 'gemini-3.5-flash-lite'})`
                : apiKey
                  ? 'Session Key Active'
                  : 'Demo Fallback'}
            </span>
          </div>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-xs text-subtle">
            Session Gemini API Key (optional if set in backend/.env)
          </span>
          <input
            type="password"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="AIzaSy..."
            className="h-9 rounded bg-panel border border-border text-fg font-mono text-xs px-3 focus:border-border-strong focus:outline-none"
          />
          <span className="font-mono text-[11px] text-subtle">
            Stored only in sessionStorage and sent via X-Gemini-Api-Key header.
          </span>
        </label>

        <footer className="flex flex-wrap justify-end gap-2 pt-3 border-t border-border">
          <button
            type="button"
            onClick={() => {
              setDraft('');
              onSaveKey('');
              onClose();
            }}
            className="h-8 px-3 rounded bg-elevated border border-border hover:border-border-strong font-mono text-xs text-fg"
          >
            Clear Key
          </button>
          <button
            type="button"
            onClick={() => {
              onSaveKey(draft.trim());
              onClose();
            }}
            className="h-8 px-4 rounded bg-fg text-bg hover:bg-fg-hover font-semibold text-xs"
          >
            Save &amp; Apply
          </button>
        </footer>
      </div>
    </div>
  );
}
