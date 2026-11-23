"use client";
import { useEffect, useRef } from "react";

const POSITION_SMOOTHING_MS = 95;
const SCALE_SMOOTHING_MS = 55;
const MAX_FRAME_MS = 64;

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointer.matches) return;
    const node = cursorRef.current;
    if (!node) return;
    document.documentElement.classList.add("custom-cursor-active");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let targetX = -100, targetY = -100, currentX = -100, currentY = -100, scale = 1, targetScale = 1, hoverScale = 1, frame = 0, hidden = false, last = performance.now();
    const approach = (value: number, goal: number, duration: number, delta: number) => {
      if (reduced) return goal;
      const next = value + (goal - value) * (1 - Math.exp(-delta / duration));
      return Math.abs(goal - next) < 0.05 ? goal : next;
    };
    const tick = (now: number) => {
      const delta = Math.min(Math.max(now - last, 0), MAX_FRAME_MS);
      last = now;
      currentX = approach(currentX, targetX, POSITION_SMOOTHING_MS, delta);
      currentY = approach(currentY, targetY, POSITION_SMOOTHING_MS, delta);
      scale = approach(scale, targetScale, SCALE_SMOOTHING_MS, delta);
      node.style.transform = `translate3d(${currentX - 13}px,${currentY - 13}px,0) scale(${scale})`;
      frame = requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      hidden = Boolean((event.target as Element | null)?.closest?.("[data-cursor='hide']"));
      node.dataset.visible = hidden ? "false" : "true";
    };
    const leave = () => { hidden = false; node.dataset.visible = "false"; };
    const over = (event: PointerEvent) => { const target = event.target as HTMLElement; hoverScale = target.closest("a,button,[role='button'],[data-cursor='interactive']") ? 1.28 : target.closest("input,textarea,select") ? 0.62 : 1; targetScale = hoverScale; };
    const down = () => { targetScale *= 0.78; };
    const up = () => { targetScale = hoverScale; };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      document.documentElement.classList.remove("custom-cursor-active");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, []);
  return <div ref={cursorRef} className="custom-cursor" aria-hidden="true" />;
}
