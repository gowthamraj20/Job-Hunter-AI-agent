import { useEffect, useRef } from 'react';

const ARROW_PATH = 'M3 2.5L17.5 9.8L10.8 11.7L8.2 18.2L3 2.5Z';

function getHoverInfo(el) {
  if (!el || !el.closest) return null;
  if (el.closest('input[type="text"], input[type="password"], input:not([type]), textarea')) {
    return { mode: 'text', label: '' };
  }
  if (el.closest('#drop-zone')) return { mode: 'hover', label: 'DROP PDF' };
  const btn = el.closest('button, a, select, [role="button"], .job-item');
  if (!btn) return null;
  const id = btn.id || '';
  if (id.includes('export') || id.includes('download')) return { mode: 'hover', label: 'EXPORT' };
  if (id.includes('analyze')) return { mode: 'hover', label: 'RUN ↵' };
  if (btn.classList.contains('region-pill') || btn.classList.contains('region-quick-btn')) {
    return { mode: 'hover', label: 'SCAN' };
  }
  if (btn.tagName === 'SELECT') return { mode: 'hover', label: 'FILTER' };
  if (btn.tagName === 'A' && btn.target === '_blank') return { mode: 'hover', label: 'OPEN ↗' };
  return { mode: 'hover', label: 'EXEC' };
}

export default function FrostCursor() {
  const coreRef = useRef(null);
  const reticleRef = useRef(null);
  const arrowWrapRef = useRef(null);
  const arrowPathRef = useRef(null);
  const echoPathRef = useRef(null);
  const ibeamRef = useRef(null);
  const tagRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const core = coreRef.current;
    const reticle = reticleRef.current;
    const arrowWrap = arrowWrapRef.current;
    const arrowPath = arrowPathRef.current;
    const echoPath = echoPathRef.current;
    const ibeam = ibeamRef.current;
    const tag = tagRef.current;

    if (!finePointer || reducedMotion || !core || !reticle || !arrowWrap || !arrowPath || !echoPath || !ibeam || !tag) {
      return undefined;
    }

    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let active = false;
    let isHovering = false;
    let rafId = 0;

    function spawnRipple(x, y) {
      const ring = document.createElement('span');
      ring.className = 'cursor-web3-ring';
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      document.body.appendChild(ring);
      setTimeout(() => ring.remove(), 430);
    }

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!active) {
        active = true;
        rx = mx;
        ry = my;
        document.documentElement.classList.add('has-custom-cursor');
        core.classList.remove('opacity-0');
        reticle.classList.remove('opacity-0');
      }
      core.style.transform = `translate3d(${mx}px, ${my}px, 0)`;

      const info = getHoverInfo(e.target);
      if (info && info.mode === 'text') {
        isHovering = false;
        arrowWrap.classList.add('hidden');
        reticle.classList.add('opacity-0');
        ibeam.classList.remove('hidden');
        tag.classList.add('hidden');
      } else if (info && info.mode === 'hover') {
        isHovering = true;
        arrowWrap.classList.remove('hidden');
        arrowWrap.style.transform = 'translate(-3px, -2px) scale(1.08)';
        arrowPath.setAttribute('fill', '#10B981');
        arrowPath.setAttribute('stroke', '#050507');
        echoPath.setAttribute('stroke', '#FAFAFA');
        reticle.classList.remove('opacity-0');
        ibeam.classList.add('hidden');
        tag.textContent = info.label;
        tag.classList.remove('hidden');
      } else {
        isHovering = false;
        arrowWrap.classList.remove('hidden');
        arrowWrap.style.transform = 'translate(-3px, -2px) scale(1)';
        arrowPath.setAttribute('fill', '#050507');
        arrowPath.setAttribute('stroke', '#10B981');
        echoPath.setAttribute('stroke', '#06B6D4');
        reticle.classList.remove('opacity-0');
        ibeam.classList.add('hidden');
        tag.classList.add('hidden');
      }
    };

    const onDown = () => {
      if (!active) return;
      arrowWrap.style.transform = 'translate(-3px, -2px) scale(0.86)';
      spawnRipple(mx, my);
    };

    const onUp = () => {
      arrowWrap.style.transform = `translate(-3px, -2px) scale(${isHovering ? 1.08 : 1})`;
    };

    const onLeave = () => {
      active = false;
      core.classList.add('opacity-0');
      reticle.classList.add('opacity-0');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    const loop = () => {
      rx += (mx - rx) * 0.26;
      ry += (my - ry) * 0.26;
      reticle.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      rafId = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <>
      <div
        id="fx-cursor-reticle"
        ref={reticleRef}
        className="fixed top-0 left-0 z-[9999] pointer-events-none opacity-0 transition-opacity duration-150"
        aria-hidden="true"
      >
        <div className="-translate-x-[1px] -translate-y-[1px] opacity-65">
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            style={{ filter: 'drop-shadow(0 0 6px rgba(6, 182, 212, 0.45))' }}
          >
            <path
              ref={echoPathRef}
              d={ARROW_PATH}
              fill="none"
              stroke="#06B6D4"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <div
        id="fx-cursor-core"
        ref={coreRef}
        className="fixed top-0 left-0 z-[9999] pointer-events-none opacity-0 transition-opacity duration-150"
        aria-hidden="true"
      >
        <div
          ref={arrowWrapRef}
          className="relative transition-transform duration-100"
          style={{ transform: 'translate(-3px, -2px)' }}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            style={{ filter: 'drop-shadow(0 0 6px rgba(16, 185, 129, 0.48))' }}
          >
            <path
              ref={arrowPathRef}
              d={ARROW_PATH}
              fill="#050507"
              stroke="#10B981"
              strokeWidth="1.45"
              strokeLinejoin="round"
            />
          </svg>
          <span
            id="fx-cursor-tag"
            ref={tagRef}
            className="hidden absolute left-2 top-6 px-1.5 py-0.5 rounded bg-surface/95 border border-emerald/60 font-mono text-[11px] leading-none tracking-wider text-emerald whitespace-nowrap shadow-[0_0_10px_rgba(16,185,129,0.22)]"
          />
        </div>
        <span
          id="fx-cursor-ibeam"
          ref={ibeamRef}
          className="hidden block -translate-x-1/2 -translate-y-1/2 w-0.5 h-4 bg-emerald shadow-[0_0_8px_#10B981]"
        />
      </div>
    </>
  );
}
