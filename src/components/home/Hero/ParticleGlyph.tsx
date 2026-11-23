"use client";
import { useEffect, useRef } from "react";

const GLYPH = "</>";

type SymbolState = "coding" | "transforming-to-gear" | "gear" | "transforming-to-code";

interface Point {
  x: number;
  y: number;
}

interface Particle {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  twinkle: number;
  targetCode: Point;
  targetGear: Point;
}

export function ParticleGlyph({ glyph = GLYPH }: { glyph?: string } = {}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let raf = 0;
    let visible = true;
    let last = performance.now();

    // Two-way transformation state machine
    let symbolState: SymbolState = "coding";
    let destructionStartTime = 0;
    let assemblyStartTime = 0;

    // Pointer state. `energy` accumulates from how fast the pointer moves and
    // decays every frame, so a fast swipe blasts particles wide while a still
    // cursor lets them drift home again.
    const pointer = { x: -9999, y: -9999, px: -9999, py: -9999, inside: false, energy: 0 };

    // Samples the coding glyph into an array of candidate points
    const sampleGlyph = (): Point[] => {
      const off = document.createElement("canvas");
      off.width = Math.max(1, width);
      off.height = Math.max(1, height);
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return [];
      const fontSize = Math.min(width * 0.5, height * 0.66);
      octx.fillStyle = "#fff";
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.font = `700 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      try {
        (octx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "-0.06em";
      } catch {
        /* older browsers */
      }
      octx.fillText(glyph, off.width / 2, off.height / 2);
      const { data } = octx.getImageData(0, 0, off.width, off.height);
      const gap = Math.max(2, Math.min(4, Math.round(fontSize / 90)));
      const points: Point[] = [];
      for (let y = 0; y < off.height; y += gap) {
        for (let x = 0; x < off.width; x += gap) {
          if (data[(y * off.width + x) * 4 + 3] > 128) points.push({ x, y });
        }
      }
      return points;
    };

    // Samples an 8-tooth settings gear with a circular body and hollow center,
    // resampled to match the exact particle count of the coding glyph.
    const sampleGear = (targetCount: number): Point[] => {
      const off = document.createElement("canvas");
      off.width = Math.max(1, width);
      off.height = Math.max(1, height);
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return [];

      const cx = off.width / 2;
      const cy = off.height / 2;

      // Sizing calibrated to match visual scale of the coding symbol
      const rOuter = Math.min(width, height) * 0.235;
      const rRoot = rOuter * 0.75;
      const rHole = rOuter * 0.35;

      const teeth = 8;
      const step = (Math.PI * 2) / teeth;
      const deg = Math.PI / 180;

      // Draw 8-tooth gear profile with root arcs, tapered flanks, and crest arcs
      octx.beginPath();
      for (let i = 0; i < teeth; i++) {
        const mid = i * step;
        const a0 = mid - step * 0.5;
        const a1 = mid - 11 * deg;
        const a2 = mid - 6 * deg;
        const a3 = mid + 6 * deg;
        const a4 = mid + 11 * deg;
        const a5 = mid + step * 0.5;

        octx.arc(cx, cy, rRoot, a0, a1, false);
        octx.lineTo(cx + Math.cos(a2) * rOuter, cy + Math.sin(a2) * rOuter);
        octx.arc(cx, cy, rOuter, a2, a3, false);
        octx.lineTo(cx + Math.cos(a4) * rRoot, cy + Math.sin(a4) * rRoot);
        octx.arc(cx, cy, rRoot, a4, a5, false);
      }
      octx.closePath();
      octx.fillStyle = "#fff";
      octx.fill();

      // Cut out the clearly visible hollow center hole
      octx.globalCompositeOperation = "destination-out";
      octx.beginPath();
      octx.arc(cx, cy, rHole, 0, Math.PI * 2);
      octx.fill();
      octx.globalCompositeOperation = "source-over";

      const { data } = octx.getImageData(0, 0, off.width, off.height);
      const gap = 3;
      const raw: Point[] = [];
      for (let y = 0; y < off.height; y += gap) {
        for (let x = 0; x < off.width; x += gap) {
          if (data[(y * off.width + x) * 4 + 3] > 128) raw.push({ x, y });
        }
      }

      if (raw.length === 0) return [];

      // Sort gear points radially by angle around center
      raw.sort((a, b) => {
        const angA = Math.atan2(a.y - cy, a.x - cx);
        const angB = Math.atan2(b.y - cy, b.x - cx);
        if (Math.abs(angA - angB) > 0.03) return angA - angB;
        return Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy);
      });

      // Resample to the exact targetCount of particles
      const result: Point[] = [];
      const M = raw.length;
      for (let i = 0; i < targetCount; i++) {
        const idx = Math.floor((i * M) / targetCount);
        result.push({ x: raw[idx].x, y: raw[idx].y });
      }
      return result;
    };

    const build = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = width / 2;
      const cy = height / 2;

      // Sample coding points and sort them radially to match gear layout
      const rawCode = sampleGlyph();
      if (rawCode.length === 0) return;

      const codeTargets = [...rawCode].sort((a, b) => {
        const angA = Math.atan2(a.y - cy, a.x - cx);
        const angB = Math.atan2(b.y - cy, b.x - cx);
        if (Math.abs(angA - angB) > 0.03) return angA - angB;
        return Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy);
      });

      // Sample gear targets with identical particle count
      const gearTargets = sampleGear(codeTargets.length);

      const isCurrentGear = symbolState === "gear" || symbolState === "transforming-to-code";

      particles = codeTargets.map((pt, i) => {
        const gPt = gearTargets[i] || pt;
        const activeTarget = isCurrentGear ? gPt : pt;
        return {
          hx: activeTarget.x,
          hy: activeTarget.y,
          x: pt.x + (Math.random() - 0.5) * 46,
          y: pt.y + (Math.random() - 0.5) * 46,
          vx: 0,
          vy: 0,
          size: 1.1 + Math.random() * 1.2,
          phase: Math.random() * Math.PI * 2,
          twinkle: 0.6 + Math.random() * 1.6,
          targetCode: pt,
          targetGear: gPt,
        };
      });
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#fff";
      ctx.globalAlpha = 0.85;
      for (const p of particles) {
        ctx.fillRect(p.targetCode.x, p.targetCode.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const step = Math.min(48, now - last) / 16.667;
      last = now;
      const t = now / 1000;

      const isInteractive = symbolState === "coding" || symbolState === "gear";

      // Pointer physics & energy tracking
      const moved = pointer.inside ? Math.hypot(pointer.x - pointer.px, pointer.y - pointer.py) : 0;
      pointer.px = pointer.x;
      pointer.py = pointer.y;

      // Allow fast mouse movements to scatter particles farther apart
      pointer.energy = Math.min(95, pointer.energy + moved * 0.65) * 0.91;

      const radius = 50 + pointer.energy * 1.6;
      const strength = pointer.energy * 0.095;

      ctx.clearRect(0, 0, width, height);

      // Cursor-following glow is independent of symbol transformation detector
      if (pointer.inside && pointer.energy > 3) {
        const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, radius);
        glow.addColorStop(0, "rgba(59,140,240,0.16)");
        glow.addColorStop(1, "rgba(59,140,240,0)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "#fff";

      // Tuned spring physics: gradual, smooth, natural return without abrupt snap
      const springStiffness = 0.019;
      const friction = Math.pow(0.895, step);

      for (const p of particles) {
        p.vx += (p.hx - p.x) * springStiffness * step;
        p.vy += (p.hy - p.y) * springStiffness * step;

        // Mouse scattering only active during interactive states
        if (isInteractive && strength > 0.02) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < radius && d > 0.001) {
            const f = (1 - d / radius) * strength * step;
            p.vx += (dx / d) * f + (Math.random() - 0.5) * f * 0.7;
            p.vy += (dy / d) * f + (Math.random() - 0.5) * f * 0.7;
          }
        }

        p.vx *= friction;
        p.vy *= friction;
        p.x += p.vx * step;
        p.y += p.vy * step;

        ctx.globalAlpha = 0.5 + 0.4 * (0.5 + 0.5 * Math.sin(t * p.twinkle + p.phase));
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      // State machine logic
      if (particles.length > 0) {
        if (isInteractive) {
          // Detect when current symbol is more than 90% destroyed
          const dispDist = Math.max(16, Math.min(width, height) * 0.055);
          const dispDistSq = dispDist * dispDist;
          let displacedCount = 0;

          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            const dx = p.x - p.hx;
            const dy = p.y - p.hy;
            if (dx * dx + dy * dy > dispDistSq) {
              displacedCount++;
            }
          }

          const displacedPct = (displacedCount / particles.length) * 100;

          // Must strictly exceed 90% and hold for 140ms to avoid single-frame triggers
          if (displacedPct > 90) {
            if (destructionStartTime === 0) {
              destructionStartTime = now;
            } else if (now - destructionStartTime >= 140) {
              // Trigger transformation!
              if (symbolState === "coding") {
                symbolState = "transforming-to-gear";
                for (const p of particles) {
                  p.hx = p.targetGear.x;
                  p.hy = p.targetGear.y;
                }
              } else {
                symbolState = "transforming-to-code";
                for (const p of particles) {
                  p.hx = p.targetCode.x;
                  p.hy = p.targetCode.y;
                }
              }
              pointer.energy = 0;
              destructionStartTime = 0;
              assemblyStartTime = 0;
            }
          } else {
            destructionStartTime = 0;
          }
        } else {
          // Assembling new shape: check when >= 85% of particles are close to targets
          const assembleDist = Math.max(14, Math.min(width, height) * 0.04);
          const assembleDistSq = assembleDist * assembleDist;
          let assembledCount = 0;

          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            const dx = p.x - p.hx;
            const dy = p.y - p.hy;
            if (dx * dx + dy * dy < assembleDistSq) {
              assembledCount++;
            }
          }

          const assembledPct = (assembledCount / particles.length) * 100;

          if (assembledPct >= 85) {
            if (assemblyStartTime === 0) {
              assemblyStartTime = now;
            } else if (now - assemblyStartTime >= 140) {
              // New symbol is assembled and stable: re-enable mouse interaction
              if (symbolState === "transforming-to-gear") {
                symbolState = "gear";
              } else {
                symbolState = "coding";
              }
              assemblyStartTime = 0;
              destructionStartTime = 0;
            }
          } else {
            assemblyStartTime = 0;
          }
        }
      }
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (reduced) {
        drawStatic();
        return;
      }
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    build();
    start();

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.inside = true;
      if (pointer.px === -9999) {
        pointer.px = pointer.x;
        pointer.py = pointer.y;
      }
    };
    const onLeave = () => {
      pointer.inside = false;
      pointer.x = -9999;
      pointer.y = -9999;
      pointer.px = -9999;
      pointer.py = -9999;
      pointer.energy = 0;
    };

    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);

    const ro = new ResizeObserver(() => {
      build();
      if (reduced) drawStatic();
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !document.hidden) start();
      else stop();
    });
    io.observe(wrap);

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (visible) start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
    };
  }, [glyph]);

  return (
    <div ref={wrapRef} className="relative aspect-square w-full max-w-md select-none" aria-hidden="true">
      <div className="absolute inset-[10%] rounded-full bg-primary-500/10 blur-3xl" />
      <canvas ref={canvasRef} className="relative block h-full w-full" />
    </div>
  );
}
