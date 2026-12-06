// Unified zero-CLS kinetic scroll reveal & scroll-scrubbed parallax engine.
// Handles both static Astro nodes and hydrated React client:visible islands.

export function initScrollChoreography() {
  const root = document.documentElement;
  if (root.dataset.choreographyBound === '1') return;
  root.dataset.choreographyBound = '1';

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (prefersReducedMotion) {
    root.classList.remove('js-motion');
    document
      .querySelectorAll<HTMLElement>('[data-reveal], .reveal-on-scroll')
      .forEach((el) => {
        el.classList.add('is-revealed', 'is-visible', 'reveal-settled');
      });
    return;
  }

  root.classList.add('js-motion');

  const observedReveal = new WeakSet<Element>();
  const observedParallax = new WeakSet<Element>();
  const activeParallax = new Set<HTMLElement>();

  const settleElement = (el: HTMLElement) => {
    const rawDelay = getComputedStyle(el).getPropertyValue('--stagger-delay');
    const delayMs = parseFloat(rawDelay) || 0;
    window.setTimeout(() => {
      el.classList.add('reveal-settled');
    }, 920 + delayMs);
  };

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        el.classList.add('is-revealed', 'is-visible');
        settleElement(el);
        revealObserver.unobserve(el);
      });
    },
    {
      root: null,
      rootMargin: '0px 0px -32px 0px',
      threshold: 0,
    }
  );

  const parallaxObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) {
          activeParallax.add(el);
        } else {
          activeParallax.delete(el);
        }
      });
    },
    {
      rootMargin: '160px 0px 160px 0px',
      threshold: 0,
    }
  );

  const scanNodes = (scope: ParentNode = document) => {
    scope
      .querySelectorAll<HTMLElement>('[data-reveal], .reveal-on-scroll')
      .forEach((el) => {
        if (observedReveal.has(el)) return;
        observedReveal.add(el);
        revealObserver.observe(el);
      });

    if (window.innerWidth >= 768) {
      scope.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
        if (observedParallax.has(el)) return;
        observedParallax.add(el);
        parallaxObserver.observe(el);
      });
    }
  };

  scanNodes();

  // Catch React client:visible islands (Timeline, Socials) immediately upon hydration
  let scanQueued = false;
  const mutationObserver = new MutationObserver(() => {
    if (scanQueued) return;
    scanQueued = true;
    queueMicrotask(() => {
      scanQueued = false;
      scanNodes();
    });
  });
  mutationObserver.observe(document.body, { childList: true, subtree: true });

  // Scroll-scrubbed differential depth pass (runs only for currently visible elements)
  let parallaxRaf = 0;
  const updateParallax = () => {
    parallaxRaf = 0;
    if (activeParallax.size === 0) return;

    const vh = window.innerHeight || 1;
    const halfVh = vh * 0.5;

    activeParallax.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax || '0');
      if (!speed) return;
      const rect = el.getBoundingClientRect();
      const centerOffset = (rect.top + rect.height * 0.5 - halfVh) / vh;
      const clamped = Math.max(-0.85, Math.min(0.85, centerOffset));
      const yShift = clamped * speed;
      el.style.setProperty('--parallax-y', `${yShift.toFixed(1)}px`);
    });
  };

  const onScroll = () => {
    if (activeParallax.size === 0 || parallaxRaf) return;
    parallaxRaf = requestAnimationFrame(updateParallax);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
}
