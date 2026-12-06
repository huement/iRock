import { useEffect, type CSSProperties } from 'react';
import { socials } from '../data/portfolio';

const accentVar = (colorClass?: string) => {
  const name = (colorClass || 'text-cyan-400').replace(/^text-/, '');
  return `var(--color-${name})`;
};

export default function Socials() {
  useEffect(() => {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>(
        '#socialmedia .reveal-on-scroll, #socialmedia [data-reveal]'
      )
    );

    if (reduceMotion) {
      nodes.forEach((el) =>
        el.classList.add('is-revealed', 'is-visible', 'reveal-settled')
      );
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            el.classList.add('is-revealed', 'is-visible');
            const delay =
              parseFloat(
                getComputedStyle(el).getPropertyValue('--stagger-delay')
              ) || 0;
            window.setTimeout(
              () => el.classList.add('reveal-settled'),
              920 + delay
            );
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.12 }
    );

    nodes.forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section id="socialmedia" className="relative py-20 overflow-x-clip">
      <div className="relative w-full h-[100px] d-block block"></div>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Layered Title Header */}
        <h2
          className="layered-title text-5xl sm:text-7xl md:text-8xl font-black font-saira tracking-tight text-center mb-16 uppercase reveal-on-scroll"
          data-parallax="-22"
        >
          <i className="bx bxs-planet inline-block mr-3" aria-hidden="true"></i>
          Reach Out
        </h2>

        {/* Cyberpunk Social Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {socials.map((s, idx) => {
            const colPos = idx % 3;
            const revealDir =
              colPos === 0
                ? 'dock-left'
                : colPos === 1
                  ? 'dock-center'
                  : 'dock-right';

            return (
              <div
                key={s.title}
                data-reveal={revealDir}
                className="reveal-on-scroll flex"
                style={
                  {
                    '--stagger-delay': `${colPos * 120}ms`,
                  } as CSSProperties
                }
              >
              <div className="group relative w-full flex flex-col items-center text-center p-6 sm:p-8 rounded-2xl gcard hover:border-cyan-500/50 transition-all duration-300 hover:-translate-y-2">
                {/* HUD Top Corner Accents */}
                <div
                  className="hud-reticle absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 pointer-events-none"
                  style={{ animationDelay: `${-idx * 1.1}s` }}
                ></div>
                <div
                  className="hud-reticle hud-reticle--tr absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 pointer-events-none"
                  style={{ animationDelay: `${-1.75 - idx * 1.1}s` }}
                ></div>

                {/* Animated Social Icon */}
                <div
                  className={`mb-4 text-5xl sm:text-6xl transition-transform duration-300 group-hover:scale-125 group-hover:rotate-6 ${s.iconColorClass || 'text-cyan-400'}`}
                >
                  <i className={`bx ${s.icon}`}></i>
                </div>

                {/* Card Info */}
                <div className="flex flex-col flex-grow mb-5">
                  <h3 className="text-2xl font-extrabold font-saira tracking-tight text-slate-100 group-hover:text-white transition-colors mb-2">
                    {s.title}
                  </h3>

                  <p className="text-slate-300 text-sm font-light leading-relaxed flex-grow">
                    {s.description}
                  </p>
                </div>

                {/* Cyber CTA Button */}
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`cyber-btn cyber-btn--ghost cyber-btn--brand mt-auto ${s.iconColorClass || 'text-cyan-400'}`}
                  style={{ '--cyber-accent': accentVar(s.iconColorClass) } as CSSProperties}
                >
                  <span className="cyber-btn__face">
                    <span>{s.buttonText}</span>
                    <i
                      className="bx bx-right-arrow-alt cyber-btn__icon"
                      aria-hidden="true"
                    ></i>
                  </span>
                </a>
              </div>
            </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
