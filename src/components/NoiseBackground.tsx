import { useEffect, useRef } from 'react';

// Fast deterministic 2D value noise + fBm (replaces 1.06 MB p5.js runtime!)
function hash2d(ix: number, iy: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise2d(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2d(ix, iy);
  const b = hash2d(ix + 1, iy);
  const c = hash2d(ix, iy + 1);
  const d = hash2d(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

interface Point {
  x: number;
  y: number;
}

interface BoltBranch {
  pts: Point[];
  weight: number;
}

interface LightningBolt {
  branches: BoltBranch[];
  life: number;
  maxLife: number;
  isViolet: boolean;
  emitterRingIdx: number;
  emitterSide: -1 | 0 | 1;
  sparkX: number;
  sparkY: number;
}

interface IonStreak {
  normX: number;
  y: number;
  speed: number;
  length: number;
  thickness: number;
  alpha: number;
  seed: number;
  isViolet: boolean;
}

function buildMidpointChain(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  displace: number,
  depth: number
): Point[] {
  if (depth <= 0) {
    return [
      { x: x1, y: y1 },
      { x: x2, y: y2 },
    ];
  }
  const mx = (x1 + x2) * 0.5;
  const my = (y1 + y2) * 0.5;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  // Displace perpendicular to the bolt direction
  const nx = -dy / len;
  const ny = dx / len;
  const offset = (Math.random() - 0.5) * displace;
  const px = mx + nx * offset;
  const py = my + ny * offset;

  const left = buildMidpointChain(x1, y1, px, py, displace * 0.54, depth - 1);
  const right = buildMidpointChain(px, py, x2, y2, displace * 0.54, depth - 1);
  left.pop();
  return left.concat(right);
}

export default function NoiseBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = 0;
    let height = 0;
    let isIntersecting = true;
    let rafId = 0;

    const RING_NORMS = [0.14, 0.32, 0.5, 0.68, 0.86];
    const ringFlash = new Float32Array(RING_NORMS.length * 2); // left & right emitter flash

    const resize = () => {
      if (!container || !canvas) return;
      width = Math.max(container.clientWidth, 1);
      height = Math.max(container.clientHeight, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const STREAK_COUNT = window.innerWidth < 768 ? 48 : 88;
    const streaks: IonStreak[] = Array.from({ length: STREAK_COUNT }, () => ({
      normX: Math.max(0.12, Math.min(0.88, 0.5 + (Math.random() - 0.5) * 0.62)),
      y: Math.random() * height,
      speed: 2.2 + Math.random() * 4.8,
      length: 20 + Math.random() * 64,
      thickness: 0.9 + Math.random() * 2.3,
      alpha: 0.14 + Math.random() * 0.34,
      seed: Math.random() * 1000,
      isViolet: Math.random() < 0.28,
    }));

    const bolts: LightningBolt[] = [];

    const spawnLightningBolt = (forceEmitterArc = false) => {
      if (width <= 10 || height <= 10) return;
      const leftWall = width * (width < 768 ? 0.05 : 0.09);
      const rightWall = width - leftWall;

      const isEmitterArc = forceEmitterArc || Math.random() < 0.58;
      const isViolet = Math.random() < 0.3;
      const branches: BoltBranch[] = [];

      let startX = 0;
      let startY = 0;
      let endX = 0;
      let endY = 0;
      let ringIdx = -1;
      let side: -1 | 0 | 1 = 0;

      if (isEmitterArc) {
        // High-voltage discharge snapping from a side magnetic emitter coil into the plasma core
        ringIdx = Math.floor(Math.random() * RING_NORMS.length);
        side = Math.random() < 0.5 ? -1 : 1;
        startX = side === -1 ? leftWall + 6 : rightWall - 6;
        startY = RING_NORMS[ringIdx] * height;
        endX = width * (0.32 + Math.random() * 0.36);
        endY = startY + (Math.random() - 0.35) * height * 0.34;

        const flashSlot = ringIdx * 2 + (side === -1 ? 0 : 1);
        ringFlash[flashSlot] = 1;
      } else {
        // Longitudinal high-voltage bolt ripping vertically down the core channel
        startX = width * (0.22 + Math.random() * 0.56);
        startY = Math.random() * height * 0.35;
        endX = startX + (Math.random() - 0.5) * width * 0.22;
        endY = startY + height * (0.38 + Math.random() * 0.48);
      }

      const span = Math.hypot(endX - startX, endY - startY);
      const mainPts = buildMidpointChain(
        startX,
        startY,
        endX,
        endY,
        span * 0.24,
        5
      );
      branches.push({ pts: mainPts, weight: 1 });

      // Spawn 2–4 jagged secondary forked branches off the main trunk
      const forkCount = 2 + Math.floor(Math.random() * 3);
      for (let f = 0; f < forkCount; f++) {
        const idx =
          4 + Math.floor(Math.random() * Math.max(1, mainPts.length - 10));
        const origin = mainPts[idx];
        if (!origin) continue;
        const baseAngle = Math.atan2(endY - startY, endX - startX);
        const forkAngle =
          baseAngle + (Math.random() < 0.5 ? -1 : 1) * (0.38 + Math.random() * 0.55);
        const forkLen = span * (0.22 + Math.random() * 0.28);
        const fx = origin.x + Math.cos(forkAngle) * forkLen;
        const fy = origin.y + Math.sin(forkAngle) * forkLen;

        branches.push({
          pts: buildMidpointChain(
            origin.x,
            origin.y,
            fx,
            fy,
            forkLen * 0.26,
            4
          ),
          weight: 0.52,
        });
      }

      const maxLife = 0.16 + Math.random() * 0.18;
      bolts.push({
        branches,
        life: maxLife,
        maxLife,
        isViolet,
        emitterRingIdx: ringIdx,
        emitterSide: side,
        sparkX: startX,
        sparkY: startY,
      });
    };

    // React to page scroll with a plasma flow surge & extra electrical arcs
    let scrollSurge = 0;
    let lastScrollY = window.scrollY;
    const onScroll = () => {
      if (!isIntersecting) {
        lastScrollY = window.scrollY;
        return;
      }
      const dy = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      if (dy > 2) {
        scrollSurge = Math.min(2.6, scrollSurge + dy * 0.006);
        if (Math.random() < 0.24 && bolts.length < 6) {
          spawnLightningBolt(true);
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const observer = new IntersectionObserver(
      ([entry]) => {
        isIntersecting = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    observer.observe(container);

    let flowOffset = 0;
    let boltCooldown = 0.25;
    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
      if (!isIntersecting || document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      scrollSurge *= Math.pow(0.06, dt);
      if (scrollSurge < 0.002) scrollSurge = 0;

      flowOffset -= dt * (0.95 + scrollSurge * 1.45);

      const leftWall = width * (width < 768 ? 0.04 : 0.085);
      const rightWall = width - leftWall;

      // 1. Base Deep Starship Chamber Void
      ctx.fillStyle = '#050811';
      ctx.fillRect(0, 0, width, height);

      // 2. Central Ionized Magnetic Chamber Glow
      const coreGrad = ctx.createLinearGradient(leftWall, 0, rightWall, 0);
      coreGrad.addColorStop(0, 'rgba(5, 8, 17, 0)');
      coreGrad.addColorStop(0.25, 'rgba(14, 116, 144, 0.14)');
      coreGrad.addColorStop(
        0.5,
        `rgba(6, 182, 212, ${(0.2 + scrollSurge * 0.05).toFixed(3)})`
      );
      coreGrad.addColorStop(0.75, 'rgba(88, 28, 135, 0.15)');
      coreGrad.addColorStop(1, 'rgba(5, 8, 17, 0)');
      ctx.fillStyle = coreGrad;
      ctx.fillRect(leftWall, 0, rightWall - leftWall, height);

      // 3. Flowing Perlin-Style Plasma Ribbons
      const streamCount = width < 768 ? 9 : 15;
      const stepY = 34;
      const timeDrift = now * 0.00035;

      for (let s = 0; s < streamCount; s++) {
        const norm = s / (streamCount - 1);
        const baseX = leftWall + (rightWall - leftWall) * (0.08 + norm * 0.84);
        const centerProx = 1 - Math.abs(norm - 0.5) * 2;
        const isPrimary = s % 2 === 0;

        const alpha = (0.05 + centerProx * 0.14) * (1 + scrollSurge * 0.25);
        ctx.strokeStyle = isPrimary
          ? `rgba(0, 240, 255, ${alpha.toFixed(3)})`
          : `rgba(139, 92, 246, ${(alpha * 0.9).toFixed(3)})`;
        ctx.lineWidth = 3 + centerProx * 13;
        ctx.beginPath();

        let prevX = baseX;
        let prevY = -stepY;
        for (let y = -stepY; y <= height + stepY; y += stepY) {
          const n = noise2d(s * 0.72 + timeDrift, y * 0.0055 + flowOffset);
          const waveX = baseX + (n - 0.5) * (width * 0.13);
          if (y === -stepY) {
            ctx.moveTo(waveX, y);
          } else {
            const cx = (prevX + waveX) * 0.5;
            const cy = (prevY + y) * 0.5;
            ctx.quadraticCurveTo(prevX, prevY, cx, cy);
          }
          prevX = waveX;
          prevY = y;
        }
        ctx.stroke();
      }

      // 4. High-Velocity Ionized Energy Streaks
      const speedMult = (1 + scrollSurge * 1.1) * (dt * 60);
      for (let i = 0; i < streaks.length; i++) {
        const pt = streaks[i];
        pt.y += pt.speed * speedMult;
        const weave =
          (noise2d(pt.seed, pt.y * 0.01 + flowOffset * 0.4) - 0.5) * 0.012;
        pt.normX = Math.max(0.11, Math.min(0.89, pt.normX + weave));

        if (pt.y - pt.length > height) {
          pt.y = -10 - Math.random() * 50;
          pt.normX = Math.max(
            0.12,
            Math.min(0.88, 0.5 + (Math.random() - 0.5) * 0.62)
          );
        }

        const sx = pt.normX * width;
        ctx.strokeStyle = pt.isViolet
          ? `rgba(192, 132, 252, ${pt.alpha.toFixed(2)})`
          : `rgba(56, 189, 248, ${pt.alpha.toFixed(2)})`;
        ctx.lineWidth = pt.thickness;
        ctx.beginPath();
        ctx.moveTo(sx, pt.y);
        ctx.lineTo(sx, pt.y - pt.length);
        ctx.stroke();
      }

      // 5. Cutaway Magnetic Containment Rings & Bulkhead Emitters
      ctx.fillStyle = 'rgba(4, 7, 15, 0.92)';
      ctx.fillRect(0, 0, leftWall, height);
      ctx.fillRect(rightWall, 0, width - rightWall, height);

      ctx.strokeStyle = 'rgba(51, 65, 85, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(leftWall, 0);
      ctx.lineTo(leftWall, height);
      ctx.moveTo(rightWall, 0);
      ctx.lineTo(rightWall, height);
      ctx.stroke();

      for (let r = 0; r < RING_NORMS.length; r++) {
        const ry = RING_NORMS[r] * height;
        const leftFlash = ringFlash[r * 2];
        const rightFlash = ringFlash[r * 2 + 1];
        ringFlash[r * 2] = Math.max(0, leftFlash - dt * 3.8);
        ringFlash[r * 2 + 1] = Math.max(0, rightFlash - dt * 3.8);

        const ringBoost = Math.max(leftFlash, rightFlash);

        // Dark structural rib shadow
        ctx.strokeStyle = 'rgba(3, 6, 14, 0.52)';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(leftWall, ry);
        ctx.lineTo(rightWall, ry);
        ctx.stroke();

        // Magnetic induction line
        ctx.strokeStyle =
          ringBoost > 0.05
            ? `rgba(0, 240, 255, ${(0.2 + ringBoost * 0.45).toFixed(2)})`
            : 'rgba(71, 85, 105, 0.28)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(leftWall, ry);
        ctx.lineTo(rightWall, ry);
        ctx.stroke();

        // Left & Right Magnetic Emitter Nodes
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fillRect(leftWall - 6, ry - 11, 14, 22);
        ctx.fillRect(rightWall - 8, ry - 11, 14, 22);

        ctx.fillStyle =
          leftFlash > 0.1
            ? `rgba(246, 255, 0, ${(0.55 + leftFlash * 0.45).toFixed(2)})`
            : 'rgba(0, 240, 255, 0.58)';
        ctx.fillRect(leftWall + 4, ry - 6, 3, 12);

        ctx.fillStyle =
          rightFlash > 0.1
            ? `rgba(246, 255, 0, ${(0.55 + rightFlash * 0.45).toFixed(2)})`
            : 'rgba(0, 240, 255, 0.58)';
        ctx.fillRect(rightWall - 7, ry - 6, 3, 12);
      }

      // 6. Spawn & Render Forked High-Voltage Lightning Bolts
      boltCooldown -= dt * (1 + scrollSurge * 1.4);
      if (boltCooldown <= 0) {
        spawnLightningBolt();
        if (Math.random() < 0.32) spawnLightningBolt(true);
        boltCooldown = 0.18 + Math.random() * 0.52;
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineJoin = 'bevel';
      ctx.lineCap = 'round';

      for (let b = bolts.length - 1; b >= 0; b--) {
        const bolt = bolts[b];
        bolt.life -= dt;
        if (bolt.life <= 0) {
          bolts.splice(b, 1);
          continue;
        }

        const lifeRatio = bolt.life / bolt.maxLife;
        // High-frequency electric flicker
        const flicker = 0.68 + Math.random() * 0.32;
        const intensity = lifeRatio * flicker;

        for (let k = 0; k < bolt.branches.length; k++) {
          const branch = bolt.branches[k];
          const pts = branch.pts;
          if (pts.length < 2) continue;

          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let p = 1; p < pts.length; p++) {
            ctx.lineTo(pts[p].x, pts[p].y);
          }

          // Pass 1: Wide Atmospheric Plasma Halo
          ctx.strokeStyle = bolt.isViolet
            ? `rgba(168, 85, 247, ${(intensity * 0.24 * branch.weight).toFixed(3)})`
            : `rgba(0, 240, 255, ${(intensity * 0.24 * branch.weight).toFixed(3)})`;
          ctx.lineWidth = 8.5 * branch.weight;
          ctx.stroke();

          // Pass 2: Mid Electric Corona
          ctx.strokeStyle = bolt.isViolet
            ? `rgba(216, 180, 254, ${(intensity * 0.48 * branch.weight).toFixed(3)})`
            : `rgba(56, 189, 248, ${(intensity * 0.48 * branch.weight).toFixed(3)})`;
          ctx.lineWidth = 3.0 * branch.weight;
          ctx.stroke();

          // Pass 3: White-Hot Core Filament
          ctx.strokeStyle = `rgba(240, 249, 255, ${(intensity * 0.92 * branch.weight).toFixed(3)})`;
          ctx.lineWidth = 1.25 * branch.weight;
          ctx.stroke();
        }

        // Emitter Contact Spark Flash
        if (bolt.emitterSide !== 0) {
          ctx.fillStyle = `rgba(246, 255, 0, ${(intensity * 0.85).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(bolt.sparkX, bolt.sparkY, 4.5 * intensity, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    };

    if (prefersReducedMotion) {
      drawFrame(performance.now());
    } else {
      rafId = requestAnimationFrame(drawFrame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden z-0"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Readability Vignette + Subtle Starship Tech Grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 75% 70% at 50% 54%, rgba(5, 9, 18, 0.32) 0%, rgba(4, 7, 15, 0.84) 100%),
            linear-gradient(to right, rgba(0, 240, 255, 0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0, 240, 255, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '100% 100%, 36px 36px, 36px 36px',
        }}
      />

      {/* Left & Right Heavy Cutaway Bulkhead Trim */}
      <div className="hidden sm:flex absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-slate-950 via-slate-950/90 to-transparent border-r border-cyan-500/20 flex-col justify-around items-center py-10">
        <span className="w-1 h-8 rounded-full bg-cyan-500/30" />
        <span className="w-1 h-16 rounded-full bg-cyan-400/40" />
        <span className="w-1 h-8 rounded-full bg-cyan-500/30" />
      </div>
      <div className="hidden sm:flex absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-slate-950 via-slate-950/90 to-transparent border-l border-cyan-500/20 flex-col justify-around items-center py-10">
        <span className="w-1 h-8 rounded-full bg-cyan-500/30" />
        <span className="w-1 h-16 rounded-full bg-cyan-400/40" />
        <span className="w-1 h-8 rounded-full bg-cyan-500/30" />
      </div>
    </div>
  );
}
