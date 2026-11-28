"use client";
import { useEffect, useRef } from "react";

const GLYPH = "</>";

type SymbolState =
  | "coding"
  | "transforming-to-marketing"
  | "marketing"
  | "transforming-to-growth"
  | "growth"
  | "transforming-to-code";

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
  targetMarketing: Point;
  targetGrowth: Point;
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

    // Three-symbol transformation state machine: Coding -> Marketing -> Growth -> Coding -> ...
    let symbolState: SymbolState = "coding";
    let destructionStartTime = 0;
    let assemblyStartTime = 0;

    // Pointer state. `energy` accumulates from how fast the pointer moves and
    // decays every frame, so a fast swipe blasts particles wide while a still
    // cursor lets them drift home again.
    const pointer = { x: -9999, y: -9999, px: -9999, py: -9999, inside: false, energy: 0 };

    // 1. Samples the coding glyph into an array of candidate points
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

    // Shared rounded-rectangle path used by the growth sampler.
    const roundRectPath = (
      c: CanvasRenderingContext2D,
      rx: number,
      ry: number,
      rw: number,
      rh: number,
      radius: number
    ) => {
      c.beginPath();
      c.moveTo(rx + radius, ry);
      c.lineTo(rx + rw - radius, ry);
      c.arcTo(rx + rw, ry, rx + rw, ry + radius, radius);
      c.lineTo(rx + rw, ry + rh - radius);
      c.arcTo(rx + rw, ry + rh, rx + rw - radius, ry + rh, radius);
      c.lineTo(rx + radius, ry + rh);
      c.arcTo(rx, ry + rh, rx, ry + rh - radius, radius);
      c.lineTo(rx, ry + radius);
      c.arcTo(rx, ry, rx + radius, ry, radius);
      c.closePath();
    };

    // 2. Samples a simple outline megaphone with radiating burst dashes,
    // resampled to match the exact particle count of the coding glyph.
    const sampleMarketing = (targetCount: number): Point[] => {
      const off = document.createElement("canvas");
      off.width = Math.max(1, width);
      off.height = Math.max(1, height);
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return [];

      const s = Math.min(off.width, off.height);
      const cx = off.width / 2;
      const cy = off.height / 2;

      octx.strokeStyle = "#fff";
      octx.lineCap = "round";
      octx.lineJoin = "round";
      octx.lineWidth = Math.max(2, s * 0.018);

      // Outline megaphone kept to the same visual scale as the coding and
      // growth symbols so all three scatter with the same mouse effort.
      const tilt = -0.3;
      const bodyL = s * 0.28;
      const backH = s * 0.095;
      const mouthH = s * 0.22;
      const backX = -bodyL / 2;
      const mouthX = bodyL / 2;

      octx.save();
      octx.translate(cx - s * 0.045, cy + s * 0.03);
      octx.rotate(tilt);

      // Cone body: narrow back on the left flaring to the mouth on the right
      octx.beginPath();
      octx.moveTo(backX, -backH / 2);
      octx.lineTo(mouthX, -mouthH / 2);
      octx.lineTo(mouthX, mouthH / 2);
      octx.lineTo(backX, backH / 2);
      octx.closePath();
      octx.stroke();

      // Rounded back cap
      octx.beginPath();
      octx.ellipse(backX, 0, s * 0.02, backH * 0.55, 0, 0, Math.PI * 2);
      octx.stroke();

      // Flared mouth rim with a small speaker half-circle inside
      octx.beginPath();
      octx.ellipse(mouthX, 0, s * 0.042, mouthH * 0.55, 0, 0, Math.PI * 2);
      octx.stroke();
      octx.beginPath();
      octx.arc(mouthX - s * 0.018, 0, s * 0.028, -Math.PI / 2, Math.PI / 2);
      octx.stroke();

      // Handle hanging below the body, counter-rotated to point downwards
      octx.save();
      octx.translate(backX + bodyL * 0.35, backH * 0.5);
      octx.rotate(-tilt + 0.12);
      octx.beginPath();
      octx.moveTo(-s * 0.02, 0);
      octx.lineTo(s * 0.02, 0);
      octx.lineTo(s * 0.03, s * 0.15);
      octx.lineTo(-s * 0.03, s * 0.15);
      octx.closePath();
      octx.stroke();
      octx.restore();

      octx.restore();

      // Burst dashes fanning out from the mouth, as in the reference image
      const mcx = cx - s * 0.045 + Math.cos(tilt) * (mouthX + s * 0.042);
      const mcy = cy + s * 0.03 + Math.sin(tilt) * (mouthX + s * 0.042);
      for (const angle of [-1.35, -1.0, -0.65, -0.3, 0.05]) {
        octx.beginPath();
        octx.moveTo(mcx + Math.cos(angle) * s * 0.13, mcy + Math.sin(angle) * s * 0.13);
        octx.lineTo(mcx + Math.cos(angle) * s * 0.2, mcy + Math.sin(angle) * s * 0.2);
        octx.stroke();
      }

      const { data } = octx.getImageData(0, 0, off.width, off.height);
      const gap = 2;
      const raw: Point[] = [];
      for (let y = 0; y < off.height; y += gap) {
        for (let x = 0; x < off.width; x += gap) {
          if (data[(y * off.width + x) * 4 + 3] > 128) raw.push({ x, y });
        }
      }

      if (raw.length === 0) return [];

      // Sort marketing points radially by angle around center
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

    // 3. Samples the desktop growth monitor with rising bar chart & arrow,
    // resampled to match the exact particle count of the coding glyph.
    const sampleGrowth = (targetCount: number): Point[] => {
      const off = document.createElement("canvas");
      off.width = Math.max(1, width);
      off.height = Math.max(1, height);
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return [];

      const cx = off.width / 2;
      const cy = off.height / 2;

      // Sizing calibrated to match visual scale of coding symbol & marketing
      const monW = Math.min(width, height) * 0.52;
      const monH = monW * 0.65;
      const standH = monW * 0.16;

      const x0 = cx - monW / 2;
      const y0 = cy - (monH + standH) / 2;

      const screenX = x0 + 7;
      const screenY = y0 + 7;
      const screenW = monW - 14;
      const screenH = monH - 24;

      // Outer monitor bezel & casing
      octx.fillStyle = "#fff";
      roundRectPath(octx, x0, y0, monW, monH, 10);
      octx.fill();

      // Cut out inner screen display area
      octx.globalCompositeOperation = "destination-out";
      roundRectPath(octx, screenX, screenY, screenW, screenH, 4);
      octx.fill();
      octx.globalCompositeOperation = "source-over";

      // Monitor bottom chin center power/camera dot
      const chinY = screenY + screenH + (y0 + monH - (screenY + screenH)) / 2;
      octx.beginPath();
      octx.arc(cx, chinY, 2.5, 0, Math.PI * 2);
      octx.fill();

      // Monitor stand (neck) & curved pedestal base
      const neckWTop = monW * 0.12;
      const neckWBot = monW * 0.18;
      const neckTopY = y0 + monH;
      const neckBotY = neckTopY + standH * 0.65;

      octx.beginPath();
      octx.moveTo(cx - neckWTop / 2, neckTopY);
      octx.lineTo(cx + neckWTop / 2, neckTopY);
      octx.lineTo(cx + neckWBot / 2, neckBotY);
      octx.lineTo(cx - neckWBot / 2, neckBotY);
      octx.closePath();
      octx.fill();

      const baseW = monW * 0.44;
      const baseH = standH * 0.35;
      const baseY = neckBotY;
      roundRectPath(octx, cx - baseW / 2, baseY, baseW, baseH, 4);
      octx.fill();

      // Inside Screen: Rising Bar Chart
      const padX = screenW * 0.08;
      const padBottom = screenH * 0.10;
      const padTop = screenH * 0.16;

      const baselineY = screenY + screenH - padBottom;
      const chartW = screenW - padX * 2;
      const chartH = screenH - padBottom - padTop;

      const barCount = 5;
      const barHeights = [0.22, 0.38, 0.54, 0.46, 0.76];
      const barGap = 8;
      const barW = (chartW - (barCount - 1) * barGap) / barCount;

      const barCenters: { x: number; topY: number }[] = [];

      for (let i = 0; i < barCount; i++) {
        const bx = screenX + padX + i * (barW + barGap);
        const bh = barHeights[i] * chartH;
        const by = baselineY - bh;
        roundRectPath(octx, bx, by, barW, bh, 2);
        octx.fill();
        barCenters.push({ x: bx + barW / 2, topY: by });
      }

      // Inside Screen: Upward Trending Line with Arrowhead
      const p0 = { x: barCenters[0].x - barW * 0.3, y: barCenters[0].topY - 14 };
      const p1 = { x: barCenters[1].x, y: barCenters[1].topY - 16 };
      const p2 = { x: barCenters[2].x, y: barCenters[2].topY - 18 };
      const p3 = { x: barCenters[3].x, y: barCenters[3].topY - 12 };
      const p4 = { x: barCenters[4].x + barW * 0.3, y: screenY + padTop * 0.5 };

      octx.lineWidth = 4.5;
      octx.lineCap = "round";
      octx.lineJoin = "round";
      octx.strokeStyle = "#fff";

      octx.beginPath();
      octx.moveTo(p0.x, p0.y);
      octx.lineTo(p1.x, p1.y);
      octx.lineTo(p2.x, p2.y);
      octx.lineTo(p3.x, p3.y);
      octx.lineTo(p4.x, p4.y);
      octx.stroke();

      // Arrowhead pointing along the direction of (p4 - p3)
      const angle = Math.atan2(p4.y - p3.y, p4.x - p3.x);
      const headLen = 13;
      const aAngle1 = angle + Math.PI * 0.78;
      const aAngle2 = angle - Math.PI * 0.78;

      octx.beginPath();
      octx.moveTo(p4.x, p4.y);
      octx.lineTo(p4.x + Math.cos(aAngle1) * headLen, p4.y + Math.sin(aAngle1) * headLen);
      octx.lineTo(p4.x + Math.cos(angle) * (headLen * 0.4), p4.y + Math.sin(angle) * (headLen * 0.4));
      octx.lineTo(p4.x + Math.cos(aAngle2) * headLen, p4.y + Math.sin(aAngle2) * headLen);
      octx.closePath();
      octx.fill();

      // Extract points from canvas
      const { data } = octx.getImageData(0, 0, off.width, off.height);
      const gap = 3;
      const raw: Point[] = [];
      for (let y = 0; y < off.height; y += gap) {
        for (let x = 0; x < off.width; x += gap) {
          if (data[(y * off.width + x) * 4 + 3] > 128) raw.push({ x, y });
        }
      }

      if (raw.length === 0) return [];

      // Sort growth points radially around center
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

      // Sample coding points and sort them radially to match marketing & growth layout
      const rawCode = sampleGlyph();
      if (rawCode.length === 0) return;

      const codeTargets = [...rawCode].sort((a, b) => {
        const angA = Math.atan2(a.y - cy, a.x - cx);
        const angB = Math.atan2(b.y - cy, b.x - cx);
        if (Math.abs(angA - angB) > 0.03) return angA - angB;
        return Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy);
      });

      // Sample marketing and growth targets with identical particle count
      const marketingTargets = sampleMarketing(codeTargets.length);
      const growthTargets = sampleGrowth(codeTargets.length);

      // The active target is wherever the current state is heading, so a resize
      // mid-transformation keeps the in-flight morph aimed at the right symbol.
      const activeKey =
        symbolState === "marketing" || symbolState === "transforming-to-marketing"
          ? "targetMarketing"
          : symbolState === "growth" || symbolState === "transforming-to-growth"
            ? "targetGrowth"
            : "targetCode";

      particles = codeTargets.map((pt, i) => {
        const mPt = marketingTargets[i] || pt;
        const grPt = growthTargets[i] || pt;
        const targets = { targetCode: pt, targetMarketing: mPt, targetGrowth: grPt };
        const activeTarget = targets[activeKey];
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
          targetMarketing: mPt,
          targetGrowth: grPt,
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

      const isInteractive =
        symbolState === "coding" || symbolState === "marketing" || symbolState === "growth";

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
              // Trigger next transformation in cycle: Coding -> Marketing -> Growth -> Coding -> ...
              if (symbolState === "coding") {
                symbolState = "transforming-to-marketing";
                for (const p of particles) {
                  p.hx = p.targetMarketing.x;
                  p.hy = p.targetMarketing.y;
                }
              } else if (symbolState === "marketing") {
                symbolState = "transforming-to-growth";
                for (const p of particles) {
                  p.hx = p.targetGrowth.x;
                  p.hy = p.targetGrowth.y;
                }
              } else if (symbolState === "growth") {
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
              if (symbolState === "transforming-to-marketing") {
                symbolState = "marketing";
              } else if (symbolState === "transforming-to-growth") {
                symbolState = "growth";
              } else if (symbolState === "transforming-to-code") {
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
