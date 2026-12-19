import { useEffect } from 'react';

const SANTA_QUIPS = [
  'TRAIN · EVAL · DEPLOY // AI/ML',
  'ZERO P1s ON PROD // SWE',
  'BGP UP · 0% LOSS // NET ENG',
  'ALL E2E TESTS GREEN // QA',
  '99.99% SLA · SHIPPED // SRE',
  'ZERO TECH DEBT // ENG MGR',
  'RAG + LLM READY // MLOPS',
  'SD-WAN & ZERO TRUST // NETSEC',
];

const AI_ERA_QUOTES = [
  'Locked In. FR.',
  'Zero L’s. Ship.',
  'Main Character Energy.',
  'Cook, Don’t Quit.',
  'Offer Incoming. Bet.',
  'No Cap, Build.',
  'W Era Loading.',
  'Stay Goated, Dev.',
  'Slay The Stack.',
  'Vibe & Deploy.',
  'Built Different. Fr.',
  'AI + You = W.',
  'Lowkey Unstoppable.',
  'Trust The Grind.',
];

const GIFT_PALETTES = [
  { box: '#EF4444', boxDark: '#B91C1C', ribbon: '#FBBF24', glow: 'rgba(251, 191, 36, 0.38)', border: 'rgba(251, 191, 36, 0.5)', text: '#FDE68A', dust: '251,191,36' },
  { box: '#06B6D4', boxDark: '#0E7490', ribbon: '#F8FAFC', glow: 'rgba(34, 211, 238, 0.36)', border: 'rgba(34, 211, 238, 0.5)', text: '#A5F3FC', dust: '34,211,238' },
  { box: '#10B981', boxDark: '#047857', ribbon: '#FDE047', glow: 'rgba(52, 211, 153, 0.36)', border: 'rgba(52, 211, 153, 0.5)', text: '#A7F3D0', dust: '52,211,153' },
  { box: '#A855F7', boxDark: '#7E22CE', ribbon: '#F472B6', glow: 'rgba(192, 132, 252, 0.38)', border: 'rgba(192, 132, 252, 0.5)', text: '#E9D5FF', dust: '192,132,252' },
];

export function CliSantaAndRoof() {
  return (
    <>
      <div id="cli-santa-track" className="absolute -top-16 inset-x-0 h-16 overflow-hidden pointer-events-none select-none z-30" aria-hidden="true">
        <div id="cli-santa-sleigh" className="absolute bottom-0 inline-flex items-end opacity-0 will-change-transform santa-dashing-cli">
          <div className="santa-gallop flex flex-col items-start gap-1">
            <span id="cli-santa-bubble" className="px-2 py-0.5 rounded bg-panel/95 border border-border-strong font-mono text-xs leading-none text-amber whitespace-nowrap shadow-sm">
              TRAIN · EVAL · DEPLOY // AI/ML
            </span>
            <svg viewBox="0 0 216 54" className="w-32 h-8 block" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="22" cy="27" rx="9" ry="10" fill="#10B981" />
              <path d="M 17 20 L 27 20 L 25 16 L 19 16 Z" fill="#059669" />
              <circle cx="38" cy="20" r="5" fill="#FDE68A" />
              <path d="M 35 22 Q 40 28 43 22 Z" fill="#FAFAFA" />
              <path d="M 33 18 Q 37 10 44 15 L 42 18 Z" fill="#EF4444" />
              <circle cx="44" cy="15" r="2" fill="#FAFAFA" />
              <path d="M 32 25 C 32 21, 43 21, 44 26 L 45 34 L 31 34 Z" fill="#EF4444" />
              <rect x="33" y="24" width="10" height="2" rx="1" fill="#FAFAFA" />
              <path d="M 10 32 C 12 39, 22 42, 46 42 C 52 42, 56 37, 57 32 L 50 32 C 49 35, 45 36, 40 36 L 18 36 C 14 36, 12 34, 10 32 Z" fill="#EF4444" />
              <path d="M 8 46 L 56 46 Q 63 46 65 40" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M 20 42 L 18 46 M 44 42 L 44 46" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M 44 28 Q 76 34 114 28 Q 144 24 176 26" stroke="#F59E0B" strokeWidth="1.1" strokeDasharray="3 2" opacity="0.85" />
              <g transform="translate(94, 10)">
                <path className="reindeer-leg-b" d="M 13 24 L 11 31 L 10 37" stroke="#78350F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path className="reindeer-leg-a" d="M 26 24 L 29 31 L 31 37" stroke="#78350F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <ellipse cx="20" cy="21" rx="10" ry="5.5" fill="#B45309" />
                <path d="M 26 19 L 32 10 L 38 11 L 35 16 L 29 21 Z" fill="#D97706" />
                <path d="M 32 10 L 30 4 M 30 6 L 27 5 M 33 10 L 35 4 M 35 6 L 38 5" stroke="#FDE68A" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M 10 19 L 6 16" stroke="#FAFAFA" strokeWidth="1.8" strokeLinecap="round" />
                <path className="reindeer-leg-a" d="M 15 24 L 13 31 L 12 37" stroke="#B45309" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <path className="reindeer-leg-b" d="M 28 24 L 31 31 L 33 37" stroke="#B45309" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </g>
              <g transform="translate(152, 8)">
                <path className="reindeer-leg-a" d="M 13 24 L 11 31 L 10 37" stroke="#92400E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path className="reindeer-leg-b" d="M 27 24 L 30 31 L 32 37" stroke="#92400E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <ellipse cx="20" cy="21" rx="10.5" ry="5.8" fill="#D97706" />
                <path d="M 27 19 L 33 10 L 39 11 L 36 16 L 30 21 Z" fill="#F59E0B" />
                <path d="M 33 10 L 31 3 M 31 6 L 28 4 M 35 10 L 37 3 M 37 6 L 40 4" stroke="#FDE68A" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M 10 19 L 6 16" stroke="#FAFAFA" strokeWidth="1.8" strokeLinecap="round" />
                <path className="reindeer-leg-b" d="M 15 24 L 13 31 L 12 37" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <path className="reindeer-leg-a" d="M 29 24 L 32 31 L 34 37" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="40" cy="12" r="2.5" fill="#EF4444" className="rudolph-nose" />
              </g>
            </svg>
          </div>
        </div>
      </div>

      <div id="cli-snow-roof" className="absolute -top-3.5 -inset-x-px z-20 pointer-events-none select-none" aria-hidden="true">
        <svg viewBox="0 0 600 38" preserveAspectRatio="none" className="w-full h-10 block snow-roof-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="snow-back-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.35" />
            </linearGradient>
            <linearGradient id="snow-main-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="48%" stopColor="#F1F5F9" />
              <stop offset="82%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
            <linearGradient id="snow-icicle-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#BAE6FD" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <path d="M 10 17 C 55 5, 115 7, 175 11 C 230 14, 275 4, 345 6 C 415 8, 465 13, 520 7 C 558 3, 582 9, 592 17 L 592 22 L 10 22 Z" fill="url(#snow-back-grad)" />
          <path d="M 118 22 L 122 22 L 120 34 Z" fill="url(#snow-icicle-grad)" />
          <path d="M 358 21 L 363 21 L 360.5 36 Z" fill="url(#snow-icicle-grad)" />
          <path d="M 526 22 L 530 22 L 528 33 Z" fill="url(#snow-icicle-grad)" />
          <path d="M 0 27 C 0 15, 7 8, 22 7 C 52 5, 84 12, 122 10 C 162 8, 194 4, 240 8 C 282 12, 316 5, 362 5 C 410 5, 444 12, 490 9 C 530 6, 566 4, 584 8 C 595 11, 600 17, 600 26 C 596 29, 591 25, 586 22 C 574 17, 558 23, 540 24 C 526 25, 522 21, 506 20 C 484 19, 468 25, 446 22 C 424 19, 404 17, 382 21 C 365 24, 355 25, 340 20 C 318 14, 290 21, 266 20 C 240 19, 222 15, 196 19 C 172 23, 152 17, 130 23 C 116 27, 108 22, 92 20 C 68 17, 46 23, 24 21 C 11 20, 4 24, 0 27 Z" fill="url(#snow-main-grad)" />
          <path d="M 14 11 C 48 6, 84 12, 122 10 C 162 8, 194 4, 240 8 C 282 12, 316 5, 362 5 C 410 5, 444 12, 490 9 C 530 6, 566 4, 584 8" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.95" />
        </svg>
        <span className="snow-glint absolute top-1 left-[19%] w-1 h-1 rounded-full bg-fg" />
        <span className="snow-glint absolute top-1 left-[60%] w-1 h-1 rounded-full bg-fg" style={{ animationDelay: '-1.6s' }} />
        <span className="snow-glint absolute top-2 left-[88%] w-0.5 h-0.5 rounded-full bg-fg" style={{ animationDelay: '-0.7s' }} />
        <span className="snow-roof-flake absolute -top-2 left-[15%] w-0.5 h-0.5 rounded-full bg-fg" />
        <span className="snow-roof-flake absolute -top-2 left-[44%] w-1 h-1 rounded-full bg-fg/85" style={{ animationDelay: '-0.9s', animationDuration: '3.1s' }} />
        <span className="snow-roof-flake absolute -top-2 left-[74%] w-0.5 h-0.5 rounded-full bg-fg/80" style={{ animationDelay: '-1.8s', animationDuration: '2.6s' }} />
      </div>
    </>
  );
}

export function FooterSantaAndRoof() {
  return (
    <footer id="site-footer" className="relative border-t border-border bg-bg py-6 touch-pan-y">
      <div id="santa-track" className="absolute -top-16 inset-x-0 h-16 overflow-hidden pointer-events-none select-none z-30" aria-hidden="true">
        <div id="santa-sleigh" className="absolute bottom-0 inline-flex items-end opacity-0 will-change-transform santa-dashing-footer">
          <div className="santa-gallop flex flex-col items-start gap-1">
            <span id="santa-bubble" className="px-2 py-0.5 rounded bg-panel/95 border border-border-strong font-mono text-xs leading-none text-amber whitespace-nowrap shadow-sm">
              TRAIN · EVAL · DEPLOY // AI/ML
            </span>
            <svg viewBox="0 0 228 58" className="w-36 h-9 block" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <radialGradient id="rudolph-aura" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#EF4444" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse cx="22" cy="30" rx="9" ry="10" fill="#10B981" />
              <path d="M 17 23 L 27 23 L 25 19 L 19 19 Z" fill="#059669" />
              <circle cx="38" cy="23" r="5" fill="#FDE68A" />
              <path d="M 35 25 Q 40 31 43 25 Z" fill="#FAFAFA" />
              <path d="M 33 21 Q 37 13 44 18 L 42 21 Z" fill="#EF4444" />
              <circle cx="44" cy="18" r="2" fill="#FAFAFA" />
              <path d="M 32 28 C 32 24, 43 24, 44 29 L 45 37 L 31 37 Z" fill="#EF4444" />
              <rect x="33" y="27" width="10" height="2" rx="1" fill="#FAFAFA" />
              <g className="santa-wave-arm">
                <path d="M 39 28 L 48 25" stroke="#EF4444" strokeWidth="3.6" strokeLinecap="round" />
                <circle cx="47.5" cy="25.2" r="1.9" fill="#FAFAFA" />
                <circle cx="50" cy="24.5" r="2.2" fill="#FBBF24" />
              </g>
              <path d="M 10 35 C 12 42, 22 45, 46 45 C 52 45, 56 40, 57 35 L 50 35 C 49 38, 45 39, 40 39 L 18 39 C 14 39, 12 37, 10 35 Z" fill="#EF4444" />
              <path d="M 8 49 L 56 49 Q 63 49 65 43" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M 20 45 L 18 49 M 44 45 L 44 49" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M 48 29 Q 76 34 106 32 Q 136 28 166 32" stroke="#F59E0B" strokeWidth="1" strokeDasharray="3 2" opacity="0.7" />
              <path d="M 48 31 Q 78 37 114 31 Q 146 27 178 30" stroke="#F59E0B" strokeWidth="1.15" strokeDasharray="3 2" opacity="0.9" />
              <g transform="translate(88, 15) scale(0.92)">
                <path className="reindeer-leg-b" style={{ animationDelay: '-0.18s' }} d="M 13 24 L 11 31 L 10 37" stroke="#451A03" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path className="reindeer-leg-a" style={{ animationDelay: '-0.18s' }} d="M 26 24 L 29 31 L 31 37" stroke="#451A03" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <ellipse cx="20" cy="21" rx="10" ry="5.5" fill="#78350F" />
                <path d="M 26 19 L 32 10 L 38 11 L 35 16 L 29 21 Z" fill="#92400E" />
                <path d="M 32 10 L 30 4 M 30 6 L 27 5 M 33 10 L 35 4 M 35 6 L 38 5" stroke="#FDE68A" strokeWidth="1.1" strokeLinecap="round" opacity="0.8" />
                <path d="M 10 19 L 6 16" stroke="#E2E8F0" strokeWidth="1.6" strokeLinecap="round" />
                <path className="reindeer-leg-a" style={{ animationDelay: '-0.18s' }} d="M 15 24 L 13 31 L 12 37" stroke="#92400E" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
                <path className="reindeer-leg-b" style={{ animationDelay: '-0.18s' }} d="M 28 24 L 31 31 L 33 37" stroke="#92400E" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
              </g>
              <g transform="translate(96, 13)">
                <path className="reindeer-leg-b" d="M 13 24 L 11 31 L 10 37" stroke="#78350F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path className="reindeer-leg-a" d="M 26 24 L 29 31 L 31 37" stroke="#78350F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <ellipse cx="20" cy="21" rx="10" ry="5.5" fill="#B45309" />
                <path d="M 26 19 L 32 10 L 38 11 L 35 16 L 29 21 Z" fill="#D97706" />
                <path d="M 32 10 L 30 4 M 30 6 L 27 5 M 33 10 L 35 4 M 35 6 L 38 5" stroke="#FDE68A" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M 10 19 L 6 16" stroke="#FAFAFA" strokeWidth="1.8" strokeLinecap="round" />
                <path className="reindeer-leg-a" d="M 15 24 L 13 31 L 12 37" stroke="#B45309" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <path className="reindeer-leg-b" d="M 28 24 L 31 31 L 33 37" stroke="#B45309" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </g>
              <g transform="translate(150, 15) scale(0.92)">
                <path className="reindeer-leg-a" style={{ animationDelay: '-0.22s' }} d="M 13 24 L 11 31 L 10 37" stroke="#78350F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path className="reindeer-leg-b" style={{ animationDelay: '-0.22s' }} d="M 27 24 L 30 31 L 32 37" stroke="#78350F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <ellipse cx="20" cy="21" rx="10.2" ry="5.6" fill="#92400E" />
                <path d="M 27 19 L 33 10 L 39 11 L 36 16 L 30 21 Z" fill="#B45309" />
                <path d="M 33 10 L 31 3 M 31 6 L 28 4 M 35 10 L 37 3 M 37 6 L 40 4" stroke="#FDE68A" strokeWidth="1.1" strokeLinecap="round" opacity="0.85" />
                <path d="M 10 19 L 6 16" stroke="#E2E8F0" strokeWidth="1.6" strokeLinecap="round" />
                <path className="reindeer-leg-b" style={{ animationDelay: '-0.22s' }} d="M 15 24 L 13 31 L 12 37" stroke="#B45309" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
                <path className="reindeer-leg-a" style={{ animationDelay: '-0.22s' }} d="M 29 24 L 32 31 L 34 37" stroke="#B45309" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
              </g>
              <g transform="translate(158, 13)">
                <path className="reindeer-leg-a" d="M 13 24 L 11 31 L 10 37" stroke="#92400E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path className="reindeer-leg-b" d="M 27 24 L 30 31 L 32 37" stroke="#92400E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <ellipse cx="20" cy="21" rx="10.5" ry="5.8" fill="#D97706" />
                <path d="M 27 19 L 33 10 L 39 11 L 36 16 L 30 21 Z" fill="#F59E0B" />
                <path d="M 33 10 L 31 3 M 31 6 L 28 4 M 35 10 L 37 3 M 37 6 L 40 4" stroke="#FDE68A" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M 10 19 L 6 16" stroke="#FAFAFA" strokeWidth="1.8" strokeLinecap="round" />
                <path className="reindeer-leg-b" d="M 15 24 L 13 31 L 12 37" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <path className="reindeer-leg-a" d="M 29 24 L 32 31 L 34 37" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="40" cy="12" r="5" fill="url(#rudolph-aura)" className="rudolph-nose" />
                <circle cx="40" cy="12" r="2.2" fill="#EF4444" className="rudolph-nose" />
              </g>
            </svg>
          </div>
        </div>
      </div>

      <div id="footer-snow-roof" className="absolute -top-4 inset-x-0 z-20 pointer-events-auto lg:pointer-events-none touch-pan-y select-none" aria-hidden="true">
        <svg viewBox="0 0 1200 28" preserveAspectRatio="none" className="w-full h-7 block snow-roof-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="footer-snow-back" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id="footer-snow-main" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="52%" stopColor="#F1F5F9" />
              <stop offset="85%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
            <linearGradient id="footer-icicle-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#BAE6FD" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <path d="M 0 14 C 120 4, 240 9, 360 6 C 490 3, 620 10, 760 5 C 900 1, 1050 9, 1200 5 L 1200 18 L 0 18 Z" fill="url(#footer-snow-back)" />
          <path d="M 164 16 L 169 16 L 166.5 26 Z" fill="url(#footer-icicle-grad)" />
          <path d="M 488 16 L 494 16 L 491 27 Z" fill="url(#footer-icicle-grad)" />
          <path d="M 832 16 L 837 16 L 834.5 25 Z" fill="url(#footer-icicle-grad)" />
          <path d="M 1068 16 L 1073 16 L 1070.5 26 Z" fill="url(#footer-icicle-grad)" />
          <path d="M 0 18 C 75 7, 150 9, 235 11 C 325 13, 405 5, 495 6 C 585 7, 665 12, 760 7 C 855 2, 945 9, 1035 8 C 1105 7, 1155 4, 1200 8 L 1200 18 C 1145 19, 1095 16, 1045 18 C 985 20, 935 16, 870 18 C 800 20, 745 16, 675 17 C 605 18, 540 20, 470 17 C 395 14, 330 19, 260 17 C 195 15, 130 19, 65 17 C 30 16, 12 18, 0 18 Z" fill="url(#footer-snow-main)" />
          <path d="M 0 14 C 75 7, 150 9, 235 11 C 325 13, 405 5, 495 6 C 585 7, 665 12, 760 7 C 855 2, 945 9, 1035 8 C 1105 7, 1155 4, 1200 8" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.95" />
        </svg>
        <span className="snow-glint absolute top-1 left-[14%] w-1 h-1 rounded-full bg-fg" />
        <span className="snow-glint absolute top-1 left-[52%] w-1 h-1 rounded-full bg-fg" style={{ animationDelay: '-1.4s' }} />
        <span className="snow-glint absolute top-1 left-[84%] w-0.5 h-0.5 rounded-full bg-fg" style={{ animationDelay: '-0.6s' }} />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-subtle">
        <span>Job Hunter AI · Built for engineers</span>
        <span>Verified public recruiter data · Never fabricated</span>
      </div>
    </footer>
  );
}

export default function SnowAndSantaEngine({ atsActive }) {
  useEffect(() => {
    window.__atsLightsActive = Boolean(atsActive);
    if (window.__syncCliLights) window.__syncCliLights(Boolean(atsActive));
  }, [atsActive]);

  useEffect(() => {
    const canvas = document.getElementById('snow-canvas');
    const impactCanvas = document.getElementById('snow-impact-canvas');
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const ctx = canvas.getContext('2d', { alpha: true });
    const ictx = impactCanvas ? impactCanvas.getContext('2d', { alpha: true }) : null;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let pointerX = -9999;
    let pointerY = -9999;
    let windTarget = 0;
    let windCurrent = 0;
    let rafId = 0;
    let destroyed = false;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (impactCanvas && ictx) {
        impactCanvas.width = Math.floor(w * dpr);
        impactCanvas.height = Math.floor(h * dpr);
        ictx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
    resize();

    const onPointerMove = (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      windTarget = (e.clientX / Math.max(1, w) - 0.5) * 18;
    };
    const onPointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
      windTarget = 0;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const cliRoofEl = document.getElementById('cli-snow-roof');
    const footerRoofEl = document.getElementById('footer-snow-roof');
    const cliSantaEl = document.getElementById('cli-santa-sleigh');
    const cliBubbleEl = document.getElementById('cli-santa-bubble');
    const santaSleighEl = document.getElementById('santa-sleigh');
    const santaBubbleEl = document.getElementById('santa-bubble');
    const cliDotsEl = document.getElementById('cli-window-dots');
    const cliGiftLayerEl = document.getElementById('cli-gift-layer');

    const impacts = [];
    const santaDust = [];
    let activeSnowballDrag = null;
    const flyingSnowballs = [];
    const snowballBlasts = [];
    let cliSantaActive = false;
    let footerSantaActive = false;
    let footerSantaTimer = null;
    let cliLoopTimer = null;
    let footerSantaPausedForSnowball = false;
    let cliQuipIdx = 0;
    let footerQuipIdx = 0;
    let cliGiftDropTimers = [];
    let quotePool = [];
    let lastShownQuote = '';
    let lastOpenDepthRatio = 0;

    const count = Math.min(110, Math.max(58, Math.round((w * h) / 16000)));
    const flakes = Array.from({ length: count }, (_, idx) => {
      const layer = idx % 10 === 0 ? 2 : idx % 3 === 0 ? 1 : 0;
      const r = layer === 2 ? Math.random() * 2.2 + 2.4 : layer === 1 ? Math.random() * 1.1 + 1.1 : Math.random() * 0.7 + 0.45;
      const vy = layer === 2 ? Math.random() * 24 + 28 : layer === 1 ? Math.random() * 16 + 16 : Math.random() * 10 + 8;
      const alpha = layer === 2 ? Math.random() * 0.16 + 0.14 : layer === 1 ? Math.random() * 0.25 + 0.22 : Math.random() * 0.18 + 0.1;
      return {
        layer,
        x: Math.random() * w,
        y: Math.random() * h,
        r,
        vy,
        vx: 0,
        settled: 0,
        alpha,
        phase: Math.random() * Math.PI * 2,
        swayFreq: Math.random() * 0.8 + 0.45,
        swayAmp: layer === 2 ? 22 : layer === 1 ? 14 : 7,
        twinkle: Math.random() * Math.PI * 2,
        tint: layer === 1 && Math.random() > 0.7 ? '220,235,255' : '250,250,252',
      };
    });

    function spawnRoofImpact(x, y, size) {
      if (impacts.length > 40) return;
      const puffs = Array.from({ length: 3 }, () => ({
        x,
        y,
        vx: (Math.random() - 0.5) * 38,
        vy: -(Math.random() * 16 + 14),
        r: Math.random() * 0.8 + 0.65,
      }));
      impacts.push({ x, y, age: 0, maxAge: 0.46, maxR: 6 + size * 2.2, puffs });
    }

    function pickNextAiQuote() {
      if (quotePool.length === 0) {
        quotePool = AI_ERA_QUOTES.slice();
        for (let i = quotePool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [quotePool[i], quotePool[j]] = [quotePool[j], quotePool[i]];
        }
      }
      let next = quotePool.pop();
      if (next === lastShownQuote && quotePool.length > 0) {
        const alt = quotePool.pop();
        quotePool.unshift(next);
        next = alt;
      }
      lastShownQuote = next;
      return next;
    }

    function pickOpenDepthRatio() {
      let ratio = 0.8 + Math.random() * 0.7;
      if (lastOpenDepthRatio > 0 && Math.abs(ratio - lastOpenDepthRatio) < 0.16) {
        ratio = lastOpenDepthRatio > 1.15 ? 0.82 + Math.random() * 0.22 : 1.24 + Math.random() * 0.24;
      }
      lastOpenDepthRatio = ratio;
      return ratio;
    }

    function isScrolledToAtsContainer() {
      if (window.scrollY <= 40) return false;
      const atsGateEl = document.getElementById('ats-gate-section');
      const bentoAtsEl = document.getElementById('bento-ats');
      const activeAtsEl = atsGateEl && !atsGateEl.hidden ? atsGateEl : bentoAtsEl && !bentoAtsEl.hidden ? bentoAtsEl : null;
      if (activeAtsEl && activeAtsEl.getBoundingClientRect().top <= window.innerHeight * 0.75) {
        return true;
      }
      const heroEl = document.getElementById('hero-section');
      return Boolean(heroEl && heroEl.getBoundingClientRect().bottom <= 180);
    }

    function spawnCliGiftDrop() {
      if (destroyed || !cliGiftLayerEl || !cliSantaEl) return;
      if (isScrolledToAtsContainer()) return;
      const layerRect = cliGiftLayerEl.getBoundingClientRect();
      const santaRect = cliSantaEl.getBoundingClientRect();
      if (layerRect.width < 40 || layerRect.height < 40) return;

      const startX = Math.max(84, Math.min(layerRect.width - 84, santaRect.left - layerRect.left + 28));
      const depthRatio = pickOpenDepthRatio();
      let targetY = Math.round(layerRect.height * depthRatio);
      if (window.innerWidth < 1024) {
        const heroEl = document.getElementById('hero-section');
        if (heroEl) {
          const heroRect = heroEl.getBoundingClientRect();
          const maxMobileY = Math.max(40, Math.round(heroRect.bottom - layerRect.top - 32));
          targetY = Math.min(targetY, maxMobileY);
        }
      }
      const palette = GIFT_PALETTES[Math.floor(Math.random() * GIFT_PALETTES.length)];
      const quoteText = pickNextAiQuote();

      const giftEl = document.createElement('div');
      giftEl.style.cssText = `position:absolute;left:${startX}px;top:6px;width:26px;height:26px;transform:translate(-50%,0);will-change:transform,opacity;filter:drop-shadow(0 4px 10px rgba(0,0,0,0.55));`;
      giftEl.innerHTML = `<svg viewBox="0 0 28 28" width="26" height="26" fill="none" aria-hidden="true">
        <g class="gift-base">
          <rect x="4" y="11" width="20" height="14" rx="2.5" fill="${palette.box}"/>
          <rect x="14" y="11" width="10" height="14" rx="2" fill="${palette.boxDark}" opacity="0.35"/>
          <rect x="12" y="11" width="4" height="14" fill="${palette.ribbon}"/>
          <rect x="4" y="16.5" width="20" height="2.6" fill="${palette.ribbon}" opacity="0.9"/>
          <rect x="4" y="11" width="20" height="2" fill="#000000" opacity="0.2"/>
        </g>
        <g class="gift-lid">
          <rect x="2.5" y="7" width="23" height="5" rx="1.6" fill="${palette.box}" stroke="${palette.ribbon}" stroke-width="0.6"/>
          <rect x="12" y="7" width="4" height="5" fill="${palette.ribbon}"/>
          <path d="M14 7 C10.5 2.5, 6.5 4.8, 10.5 7.2 M14 7 C17.5 2.5, 21.5 4.8, 17.5 7.2" stroke="${palette.ribbon}" stroke-width="2" stroke-linecap="round"/>
        </g>
      </svg>`;
      cliGiftLayerEl.appendChild(giftEl);

      const fallDuration = Math.round(1050 + depthRatio * 340);
      const startTime = performance.now();
      const swayPhase = Math.random() * Math.PI * 2;

      function openGiftAtDepth() {
        if (destroyed) { giftEl.remove(); return; }
        giftEl.style.transition = 'transform 80ms ease-out';
        giftEl.style.transform = `translate(-50%, ${targetY}px) scale(1.18, 0.82)`;
        setTimeout(() => {
          if (destroyed) { giftEl.remove(); return; }
          giftEl.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
          giftEl.style.transform = `translate(-50%, ${targetY}px) scale(1.06)`;
          giftEl.classList.add('gift-box-opened');

          const bloomEl = document.createElement('div');
          bloomEl.className = 'gift-bloom pointer-events-none';
          bloomEl.style.cssText = `position:absolute;left:${startX}px;top:${targetY + 12}px;width:44px;height:44px;border-radius:9999px;background:radial-gradient(circle, ${palette.glow} 0%, rgba(255,255,255,0) 72%);`;
          cliGiftLayerEl.appendChild(bloomEl);
          setTimeout(() => bloomEl.remove(), 600);

          const popX = layerRect.left + startX;
          const popY = layerRect.top + targetY + 12;
          for (let k = 0; k < 16; k++) {
            const ang = (Math.PI * 2 * k) / 16 + Math.random() * 0.25;
            const spd = 34 + Math.random() * 58;
            santaDust.push({
              x: popX,
              y: popY,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 22,
              r: 1.5 + Math.random() * 2.1,
              age: 0,
              maxAge: 0.5 + Math.random() * 0.35,
              rgb: k % 3 === 0 ? '255,255,255' : palette.dust,
              glow: true,
            });
          }

          const quoteEl = document.createElement('div');
          quoteEl.className = 'gift-float-quote pointer-events-none';
          quoteEl.style.cssText = `position:absolute;left:${startX}px;top:${targetY}px;white-space:nowrap;z-index:40;`;
          quoteEl.innerHTML = `<div class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-panel/95 backdrop-blur-md font-mono text-xs font-semibold tracking-wide shadow-lg" style="border:1px solid ${palette.border};box-shadow:0 8px 24px -4px rgba(0,0,0,0.7), 0 0 18px ${palette.glow};color:${palette.text};">
            <span class="w-1.5 h-1.5 rounded-full" style="background:${palette.ribbon};box-shadow:0 0 6px ${palette.ribbon};"></span>
            <span>${quoteText}</span>
          </div>`;
          cliGiftLayerEl.appendChild(quoteEl);

          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              quoteEl.classList.add('is-visible');
            });
          });

          setTimeout(() => {
            quoteEl.classList.remove('is-visible');
            quoteEl.classList.add('is-dissolving');
            setTimeout(() => quoteEl.remove(), 480);
          }, 3000);

          setTimeout(() => giftEl.remove(), 650);
        }, 80);
      }

      function stepGift(now) {
        if (destroyed) { giftEl.remove(); return; }
        const t = Math.min(1, (now - startTime) / fallDuration);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const y = 6 + (targetY - 6) * eased;
        const swayX = Math.sin(t * Math.PI * 2.4 + swayPhase) * 9 * (1 - t * 0.35);
        const rot = Math.sin(t * Math.PI * 3 + swayPhase) * 14 * (1 - t * 0.25);
        giftEl.style.transform = `translate(calc(-50% + ${swayX.toFixed(1)}px), ${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`;
        if (t < 1) requestAnimationFrame(stepGift);
        else openGiftAtDepth();
      }
      requestAnimationFrame(stepGift);
    }

    window.__syncCliLights = (atsActiveFlag) => {
      if (typeof atsActiveFlag === 'boolean') window.__atsLightsActive = atsActiveFlag;
      if (!cliDotsEl) return;
      cliDotsEl.classList.toggle('cli-lights-ats', Boolean(window.__atsLightsActive));
      cliDotsEl.classList.toggle('cli-lights-santa', !window.__atsLightsActive && (cliSantaActive || footerSantaActive));
    };

    function startCliSanta() {
      if (destroyed || !cliSantaEl) return;
      cliGiftDropTimers.forEach(clearTimeout);
      cliGiftDropTimers = [];
      cliSantaActive = true;
      if (cliBubbleEl) {
        cliBubbleEl.textContent = SANTA_QUIPS[cliQuipIdx % SANTA_QUIPS.length];
        cliQuipIdx++;
      }
      cliSantaEl.classList.remove('santa-dashing-cli');
      void cliSantaEl.offsetWidth;
      cliSantaEl.classList.add('santa-dashing-cli');
      window.__syncCliLights();

      const slots = Math.random() < 0.5 ? [2400, 5000, 7800, 10600] : [2200, 4400, 6700, 9100, 11400];
      slots.forEach((slot) => {
        cliGiftDropTimers.push(setTimeout(spawnCliGiftDrop, slot + Math.round(Math.random() * 450)));
      });
    }

    function startFooterSanta() {
      if (destroyed || !santaSleighEl || footerSantaPausedForSnowball) return;
      footerSantaActive = true;
      santaSleighEl.style.opacity = '';
      if (santaBubbleEl) {
        santaBubbleEl.textContent = SANTA_QUIPS[footerQuipIdx % SANTA_QUIPS.length];
        footerQuipIdx++;
      }
      santaSleighEl.classList.remove('santa-dashing-footer');
      void santaSleighEl.offsetWidth;
      santaSleighEl.classList.add('santa-dashing-footer');
      window.__syncCliLights();
    }

    const onCliEnd = () => {
      cliSantaActive = false;
      window.__syncCliLights();
      cliLoopTimer = setTimeout(startCliSanta, 2000);
    };
    const onFooterEnd = () => {
      footerSantaActive = false;
      window.__syncCliLights();
      if (!footerSantaPausedForSnowball) {
        if (footerSantaTimer) clearTimeout(footerSantaTimer);
        footerSantaTimer = setTimeout(startFooterSanta, 2000);
      }
    };

    if (cliSantaEl) {
      cliSantaEl.addEventListener('animationend', onCliEnd);
      cliLoopTimer = setTimeout(startCliSanta, 600);
    }
    if (santaSleighEl) {
      santaSleighEl.addEventListener('animationend', onFooterEnd);
      footerSantaTimer = setTimeout(startFooterSanta, 1200);
    }

    let lastTime = performance.now();
    function frame(now) {
      if (destroyed) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (document.hidden) {
        rafId = requestAnimationFrame(frame);
        return;
      }

      const t = now * 0.001;
      windCurrent += (windTarget - windCurrent) * Math.min(1, dt * 1.8);
      const globalGust = Math.sin(t * 0.25) * 6 + windCurrent;

      const roofs = [];
      if (cliRoofEl) {
        const cr = cliRoofEl.getBoundingClientRect();
        if (cr.bottom > 0 && cr.top < h) roofs.push({ left: cr.left, right: cr.right, y: cr.top + 8 });
      }
      if (footerRoofEl) {
        const fr = footerRoofEl.getBoundingClientRect();
        if (fr.bottom > 0 && fr.top < h) roofs.push({ left: fr.left, right: fr.right, y: fr.top + 6 });
      }

      ctx.clearRect(0, 0, w, h);
      if (ictx) ictx.clearRect(0, 0, w, h);

      for (const f of flakes) {
        if (f.settled > 0) {
          f.settled -= dt;
          if (f.settled <= 0) {
            f.y = -12; f.x = Math.random() * w; f.vx = 0; f.settled = 0;
            continue;
          }
          if (ictx) {
            const fade = Math.min(1, f.settled / 0.45);
            ictx.fillStyle = `rgba(255,255,255,${(0.75 * fade).toFixed(3)})`;
            ictx.beginPath();
            ictx.arc(f.x, f.y, Math.max(1, f.r * 0.9), 0, Math.PI * 2);
            ictx.fill();
          }
          continue;
        }

        const sway = Math.sin(t * f.swayFreq + f.phase) * f.swayAmp;
        const depthFactor = f.layer === 2 ? 1.35 : f.layer === 1 ? 1.0 : 0.55;

        if (f.layer > 0 && pointerX > -999) {
          const dx = f.x - pointerX;
          const dy = f.y - pointerY;
          const distSq = dx * dx + dy * dy;
          if (distSq < 12100 && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const push = (1 - dist / 110) * 48 * depthFactor;
            f.vx += (dx / dist) * push * dt;
          }
        }
        f.vx *= Math.pow(0.92, dt * 60);

        const prevY = f.y;
        f.x += (globalGust * depthFactor + sway + f.vx * 60) * dt;
        f.y += f.vy * dt;

        let landed = false;
        for (const roof of roofs) {
          if (f.x >= roof.left && f.x <= roof.right && prevY <= roof.y + 4 && f.y >= roof.y) {
            f.y = roof.y;
            f.settled = 0.45;
            spawnRoofImpact(f.x, roof.y, f.r);
            landed = true;
            break;
          }
        }

        if (!landed && f.y > h + 12) { f.y = -12; f.x = Math.random() * w; f.vx = 0; }
        if (f.x > w + 16) f.x = -16;
        else if (f.x < -16) f.x = w + 16;

        const a = f.alpha * (0.85 + 0.15 * Math.sin(t * 1.6 + f.twinkle));
        if (f.layer === 2) {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.8);
          grad.addColorStop(0, `rgba(${f.tint},${a})`);
          grad.addColorStop(0.45, `rgba(${f.tint},${(a * 0.45).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${f.tint},0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${f.tint},${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (ictx) {
        for (let i = impacts.length - 1; i >= 0; i--) {
          const imp = impacts[i];
          imp.age += dt;
          if (imp.age >= imp.maxAge) { impacts.splice(i, 1); continue; }
          const p = imp.age / imp.maxAge;
          const fade = 1 - p;
          const ringR = 1.5 + imp.maxR * (1 - Math.pow(1 - p, 2));
          ictx.strokeStyle = `rgba(226,232,240,${(0.55 * fade).toFixed(3)})`;
          ictx.lineWidth = 1;
          ictx.beginPath();
          ictx.ellipse(imp.x, imp.y, ringR, ringR * 0.42, 0, 0, Math.PI * 2);
          ictx.stroke();
          for (const puff of imp.puffs) {
            puff.vy += 76 * dt;
            puff.x += puff.vx * dt;
            puff.y += puff.vy * dt;
            ictx.fillStyle = `rgba(255,255,255,${(0.85 * fade).toFixed(3)})`;
            ictx.beginPath();
            ictx.arc(puff.x, puff.y, puff.r, 0, Math.PI * 2);
            ictx.fill();
          }
        }

        const rainbow = ['244,63,94', '245,158,11', '16,185,129', '6,182,212', '99,102,241', '236,72,153', '168,85,247'];
        [{ active: cliSantaActive, el: cliSantaEl }, { active: footerSantaActive, el: santaSleighEl }].forEach((runner) => {
          if (!runner.active || !runner.el) return;
          const sr = runner.el.getBoundingClientRect();
          if (sr.right > 0 && sr.left < w && sr.bottom > 0 && sr.top < h) {
            for (let k = 0; k < 2; k++) {
              if (santaDust.length > 160) break;
              santaDust.push({
                x: sr.left + 4 + Math.random() * 18,
                y: sr.bottom - 4 - Math.random() * 14,
                vx: -(Math.random() * 26 + 10),
                vy: (Math.random() - 0.65) * 24,
                r: Math.random() * 2.2 + 1.0,
                age: 0,
                maxAge: 0.7 + Math.random() * 0.45,
                rgb: rainbow[Math.floor(Math.random() * rainbow.length)],
                glow: Math.random() > 0.45,
              });
            }
          }
        });

        for (let i = santaDust.length - 1; i >= 0; i--) {
          const d = santaDust[i];
          d.age += dt;
          if (d.age >= d.maxAge) { santaDust.splice(i, 1); continue; }
          d.vy += 18 * dt;
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          const a = 1 - d.age / d.maxAge;
          if (d.glow) {
            const g = ictx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 3.2);
            g.addColorStop(0, `rgba(${d.rgb},${(a * 0.95).toFixed(3)})`);
            g.addColorStop(0.5, `rgba(${d.rgb},${(a * 0.4).toFixed(3)})`);
            g.addColorStop(1, `rgba(${d.rgb},0)`);
            ictx.fillStyle = g;
            ictx.beginPath();
            ictx.arc(d.x, d.y, d.r * 3.2, 0, Math.PI * 2);
            ictx.fill();
          } else {
            ictx.fillStyle = `rgba(${d.rgb},${(a * 0.92).toFixed(3)})`;
            ictx.beginPath();
            ictx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
            ictx.fill();
          }
        }
      }

      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);

    return () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      cliGiftDropTimers.forEach(clearTimeout);
      if (cliLoopTimer) clearTimeout(cliLoopTimer);
      if (footerSantaTimer) clearTimeout(footerSantaTimer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      if (cliSantaEl) cliSantaEl.removeEventListener('animationend', onCliEnd);
      if (santaSleighEl) santaSleighEl.removeEventListener('animationend', onFooterEnd);
    };
  }, []);

  return (
    <>
      <canvas id="snow-canvas" className="fixed inset-0 w-full h-full pointer-events-none z-0" aria-hidden="true" />
      <canvas id="snow-impact-canvas" className="fixed inset-0 w-full h-full pointer-events-none z-30" aria-hidden="true" />
    </>
  );
}
