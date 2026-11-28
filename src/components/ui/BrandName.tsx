"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";

const MAX_SHORT_CHARS = 7;

export function BrandName({ name }: { name: string }) {
  const boxRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [shift, setShift] = useState(0);
  const isTruncated = name.length > MAX_SHORT_CHARS;
  const shortName = isTruncated ? `${name.slice(0, MAX_SHORT_CHARS).trimEnd()}..` : name;

  useEffect(() => {
    const box = boxRef.current;
    const text = textRef.current;
    if (!box || !text) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      setShift(Math.min(0, Math.round(box.clientWidth - text.scrollWidth)));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    schedule();
    if (document.fonts?.ready) document.fonts.ready.then(schedule).catch(() => {});
    const ro = new ResizeObserver(schedule);
    ro.observe(box);
    return () => { cancelAnimationFrame(frame); ro.disconnect(); };
  }, [name]);

  return (
    <span
      ref={boxRef}
      className="brand-name"
      {...(isTruncated ? { "data-truncated": "true" } : {})}
      {...(shift < 0 ? { "data-overflow": "true" } : {})}
      style={{ "--brand-shift": `${shift}px` } as CSSProperties}
    >
      {isTruncated && (
        <span className="brand-name-short" aria-hidden="true">
          {shortName}
        </span>
      )}
      <span ref={textRef} className="brand-name-full">
        {name}
      </span>
    </span>
  );
}
