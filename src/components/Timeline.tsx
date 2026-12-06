import { useEffect, useRef, useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
import 'prismjs/components/prism-markup-templating';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-php';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-markdown';
import 'prismjs/components/prism-typescript';
import { timeline } from '../data/portfolio';
import NoiseBackground from './NoiseBackground';
import { playUiSound } from '../utils/uiSounds';

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

export default function Timeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const mobileScrollerRef = useRef<HTMLDivElement>(null);
  const beamFillRef = useRef<HTMLDivElement>(null);
  const beamSparkRef = useRef<HTMLSpanElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);

  useEffect(() => {
    if (trackRef.current) {
      Prism.highlightAllUnder(trackRef.current);
    }

    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const scroller = mobileScrollerRef.current;
    if (!section || !viewport || !track || !scroller) return;

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let isDesktopSticky = window.innerWidth >= 768 && !reduceMotion;
    let maxTranslate = 0;
    let targetProgress = 0;
    let smoothProgress = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const updateProgressVisuals = (p: number) => {
      if (beamFillRef.current) {
        beamFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
      if (beamSparkRef.current) {
        beamSparkRef.current.style.left = `${(p * 100).toFixed(2)}%`;
      }
      const nextIdx = Math.min(
        timeline.length - 1,
        Math.round(p * (timeline.length - 1))
      );
      if (nextIdx !== activeIndexRef.current) {
        activeIndexRef.current = nextIdx;
        setActiveIndex(nextIdx);
      }
    };

    const measure = () => {
      isDesktopSticky = window.innerWidth >= 768 && !reduceMotion;
      if (!isDesktopSticky) {
        track.style.transform = 'translate3d(0, 0, 0)';
        maxTranslate = 0;
        return;
      }
      const scrollerWidth = scroller.clientWidth;
      const totalWidth = track.scrollWidth;
      maxTranslate = Math.max(0, totalWidth - scrollerWidth);
    };

    const computeScrollTarget = () => {
      if (!isDesktopSticky) return;
      const rect = section.getBoundingClientRect();
      const stickyHeight = viewport.offsetHeight || window.innerHeight;
      const runway = Math.max(1, section.offsetHeight - stickyHeight);
      // Sticky engages when section.top crosses sticky top offset (52px)
      const scrolled = 52 - rect.top;
      const raw = clamp(scrolled / runway, 0, 1);
      // Small 4% entry/exit cushion so first & last cards settle cleanly
      targetProgress = clamp((raw - 0.04) / 0.92, 0, 1);
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!isDesktopSticky) return;

      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      const damp = 1 - Math.exp(-dt * 14);
      smoothProgress += (targetProgress - smoothProgress) * damp;

      if (Math.abs(targetProgress - smoothProgress) < 0.0004) {
        smoothProgress = targetProgress;
      } else {
        rafId = requestAnimationFrame(tick);
      }

      const x = -smoothProgress * maxTranslate;
      track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
      updateProgressVisuals(smoothProgress);
    };

    const startTick = () => {
      if (!rafId && isDesktopSticky) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onWindowScroll = () => {
      if (!isDesktopSticky) return;
      computeScrollTarget();
      startTick();
    };

    const onMobileTrackScroll = () => {
      if (isDesktopSticky || !scroller) return;
      const maxScroll = Math.max(1, scroller.scrollWidth - scroller.clientWidth);
      const p = clamp(scroller.scrollLeft / maxScroll, 0, 1);
      updateProgressVisuals(p);
    };

    const onResize = () => {
      measure();
      computeScrollTarget();
      smoothProgress = targetProgress;
      if (isDesktopSticky) {
        track.style.transform = `translate3d(${(-smoothProgress * maxTranslate).toFixed(1)}px, 0, 0)`;
        updateProgressVisuals(smoothProgress);
      }
    };

    measure();
    computeScrollTarget();
    smoothProgress = targetProgress;
    if (isDesktopSticky) {
      track.style.transform = `translate3d(${(-smoothProgress * maxTranslate).toFixed(1)}px, 0, 0)`;
      updateProgressVisuals(smoothProgress);
    }

    const ro = new ResizeObserver(onResize);
    ro.observe(track);

    window.addEventListener('scroll', onWindowScroll, { passive: true });
    window.addEventListener('resize', onResize);
    scroller.addEventListener('scroll', onMobileTrackScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('scroll', onWindowScroll);
      window.removeEventListener('resize', onResize);
      scroller.removeEventListener('scroll', onMobileTrackScroll);
    };
  }, []);

  const jumpToEra = (index: number) => {
    playUiSound('click');
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const scroller = mobileScrollerRef.current;
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const targetRatio =
      timeline.length > 1 ? index / (timeline.length - 1) : 0;

    if (window.innerWidth >= 768 && !reduceMotion && section && viewport) {
      const sectionDocTop = section.getBoundingClientRect().top + window.scrollY;
      const stickyHeight = viewport.offsetHeight || window.innerHeight;
      const runway = Math.max(1, section.offsetHeight - stickyHeight);
      // Invert the 4%..96% cushion mapping so the chosen card lands squarely in focus
      const rawRatio = 0.04 + targetRatio * 0.92;
      const destY = sectionDocTop - 52 + rawRatio * runway;
      window.scrollTo({ top: destY, behavior: 'smooth' });
      return;
    }

    if (scroller) {
      const cards = scroller.querySelectorAll<HTMLElement>('.timeline-era-card');
      const card = cards[index];
      if (card) {
        const left =
          card.offsetLeft - scroller.clientWidth / 2 + card.offsetWidth / 2;
        scroller.scrollTo({
          left: Math.max(0, left),
          behavior: reduceMotion ? 'auto' : 'smooth',
        });
      }
      activeIndexRef.current = index;
      setActiveIndex(index);
    }
  };

  const activeItem = timeline[activeIndex] ?? timeline[0];

  return (
    <section
      id="timeline"
      ref={sectionRef}
      aria-label="Career and Education Timeline"
      className="relative z-20 bg-slate-950 md:h-[300vh]"
    >
      {/* Sticky Starship Reactor Viewport on Desktop; Natural Height on Mobile */}
      <div
        ref={viewportRef}
        className="relative w-full overflow-hidden py-14 md:py-6 md:sticky md:top-[52px] md:h-[calc(100vh-52px)] flex flex-col justify-between"
      >
        {/* High-Voltage Starship Plasma & Forked Lightning Core */}
        <NoiseBackground />

        {/* 1. Centered HUD Header + Giant MY HISTORY Watermark */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
          <div className="relative flex flex-col items-center justify-center">
            <h2 className="sr-only">My Work and Education History</h2>

            {/* Scaled Bleed Watermark Behind Centered HUD Box */}
            <div
              className="giant-bleed-text !text-[clamp(5.2rem,15.5vw,15.5rem)] !top-[62%] sm:!top-[58%] opacity-80"
              aria-hidden="true"
            >
              <span>MY</span>
              <span className="stroke-text">HISTORY</span>
            </div>

            {/* Centered HUD Readout Box */}
            <div className="relative z-10 max-w-xl w-full mx-auto bg-slate-950/88 backdrop-blur-md border border-cyan-500/40 rounded px-5 py-3.5 shadow-[0_0_28px_rgba(0,240,255,0.16)] font-mono text-center">
              <div className="flex items-center justify-center gap-3 text-[11px] uppercase tracking-widest text-cyan-300 mb-1.5">
                <span className="font-bold">
                  ERA {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(timeline.length).padStart(2, '0')} // {activeItem.era}
                </span>
                <span className="text-slate-600" aria-hidden="true">
                  •
                </span>
                <span className="text-cyberYellow font-bold">
                  {activeItem.company}
                </span>
              </div>
              <p className="text-slate-300 text-xs leading-relaxed">
                Scroll naturally down the page (or click any year node below) to
                scrub through my career expressed in each era&apos;s primary stack.
              </p>
            </div>
          </div>

          {/* 2. Interactive Cyber Conduit Timeline Rail */}
          <div
            className="relative z-10 mt-5 sm:mt-6 pt-3 pb-1"
            role="navigation"
            aria-label="Jump to career era"
          >
            {/* Horizontal Plasma Conduit Track (Desktop / Tablet) */}
            <div className="relative mx-auto">
              {/* Base Unlit Conduit Line */}
              <div
                className="hidden sm:block absolute left-[6%] right-[6%] top-[15px] h-[3px] bg-slate-800/95 rounded-full overflow-visible"
                aria-hidden="true"
              >
                {/* Energized Plasma Beam Fill */}
                <div
                  ref={beamFillRef}
                  className="h-full w-full origin-left rounded-full bg-gradient-to-r from-cyan-400 via-cyberYellow to-pink-500 shadow-[0_0_14px_rgba(0,240,255,0.85)]"
                  style={{ transform: 'scaleX(0)' }}
                />
                {/* Travelling High-Voltage Spark Node */}
                <span
                  ref={beamSparkRef}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white shadow-[0_0_14px_#00f0ff,0_0_24px_#f6ff00]"
                  style={{ left: '0%' }}
                />
              </div>

              {/* Clickable Chronological Era Nodes */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 relative z-10">
                {timeline.map((item, idx) => {
                  const isCurrent = idx === activeIndex;
                  const isReached = idx <= activeIndex;

                  return (
                    <button
                      key={item.filename}
                      type="button"
                      onClick={() => jumpToEra(idx)}
                      aria-current={isCurrent ? 'step' : undefined}
                      className={`group flex flex-col items-center text-center cursor-pointer px-1.5 py-1 rounded transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                        isCurrent ? 'scale-105' : 'hover:scale-[1.03]'
                      }`}
                    >
                      {/* Conduit Socket Node */}
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-[11px] font-bold border-2 transition-all mb-1.5 ${
                          isCurrent
                            ? 'bg-cyan-400 text-slate-950 border-white shadow-[0_0_18px_rgba(0,240,255,0.9)]'
                            : isReached
                              ? 'bg-slate-900 text-cyan-300 border-cyan-400/80 shadow-[0_0_10px_rgba(0,240,255,0.35)]'
                              : 'bg-slate-950 text-slate-300 border-slate-700 group-hover:border-cyan-400/60 group-hover:text-cyan-200'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>

                      <span
                        className={`font-mono text-[10px] font-bold uppercase tracking-wider leading-tight ${
                          isCurrent ? 'text-cyberYellow' : 'text-cyan-300'
                        }`}
                      >
                        {item.era}
                      </span>
                      <span className="font-saira text-xs sm:text-sm font-bold text-white leading-tight truncate max-w-full">
                        {item.company}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 3. Horizontal Scrubbed Career Terminal Track */}
        <div
          ref={mobileScrollerRef}
          className="relative z-10 w-full overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none pb-4 pt-3 px-4 md:px-0 scrollbar-none"
        >
          <div
            ref={trackRef}
            className="flex items-stretch gap-5 sm:gap-7 w-max md:px-[max(2rem,calc((100vw-80rem)/2+2rem))] will-change-transform"
          >
            {timeline.map((item, idx) => {
              const isCurrent = idx === activeIndex;

              return (
                <article
                  key={item.filename}
                  onClick={() => {
                    if (!isCurrent) jumpToEra(idx);
                  }}
                  className={`timeline-era-card snap-center w-[85vw] max-w-[360px] sm:w-[440px] sm:max-w-none lg:w-[480px] rounded-md overflow-hidden backdrop-blur-md transition-all duration-300 flex flex-col border ${
                    isCurrent
                      ? 'bg-slate-950/94 border-cyan-400/85 shadow-[0_0_36px_rgba(0,240,255,0.24)] md:-translate-y-1'
                      : 'bg-slate-950/86 border-slate-800/90 hover:border-cyan-500/50 shadow-2xl opacity-90 hover:opacity-100'
                  }`}
                >
                  {/* Top Chronological Telemetry Banner */}
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-slate-900/95 border-b border-slate-800/90 font-mono text-[11px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          isCurrent
                            ? 'bg-cyberYellow shadow-[0_0_8px_#f6ff00]'
                            : 'bg-cyan-400/70'
                        }`}
                      />
                      <span className="font-bold text-cyan-300 truncate">
                        {item.era}
                      </span>
                      <span className="text-slate-600" aria-hidden="true">
                        //
                      </span>
                      <span className="text-slate-200 font-semibold truncate">
                        {item.role}
                      </span>
                    </div>
                    <span className="flex-shrink-0 rounded bg-cyan-950/80 border border-cyan-500/35 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                      {item.badge}
                    </span>
                  </div>

                  {/* IDE Window Titlebar */}
                  <div className="flex items-center justify-between px-3.5 py-2 bg-slate-950/95 border-b border-slate-800/80 font-mono text-xs text-slate-400">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 inline-block" />
                      <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80 inline-block" />
                      <span className="w-2.5 h-2.5 rounded-full bg-green-500/80 inline-block" />
                    </div>
                    <span className="text-white font-bold tracking-wide">
                      {item.company}
                    </span>
                    <span className="text-cyan-400 font-semibold">
                      {item.filename}
                    </span>
                  </div>

                  {/* Prism Syntax Highlighted Code Body */}
                  <div className="p-3.5 sm:p-4 overflow-x-auto overflow-y-auto max-h-[290px] sm:max-h-[320px] bg-[#060913]/92 flex-grow font-mono text-xs sm:text-[13px] leading-relaxed">
                    <pre
                      className="!bg-transparent !m-0 !p-0"
                      suppressHydrationWarning
                    >
                      <code className={`language-${item.language}`}>
                        {item.code}
                      </code>
                    </pre>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Bottom Scroll Progress Hint */}
        <div className="hidden md:flex relative z-10 max-w-7xl w-full mx-auto px-8 items-center justify-between font-mono text-[11px] uppercase tracking-widest text-slate-400">
          <span>◀ 2026 PRESENT</span>
          <span className="text-cyan-300/80">
            KEEP SCROLLING VERTICAL TO SCRUB TIMELINE
          </span>
          <span>2013 ORIGIN ▶</span>
        </div>
      </div>
    </section>
  );
}
