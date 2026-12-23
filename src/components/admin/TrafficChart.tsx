"use client";

import { useState } from "react";
import { motion } from "motion/react";
import type { SeriesPoint } from "@/lib/analytics-types";

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export function TrafficChart({ data }: { data: SeriesPoint[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 760;
  const height = 240;
  const pad = { top: 20, right: 20, bottom: 34, left: 42 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const hasData = data.some((d) => d.views > 0 || d.visitors > 0);
  const maxVal = Math.max(4, ...data.map((d) => Math.max(d.views, d.visitors)));
  const yTicks = [0, Math.round(maxVal * 0.5), maxVal];

  const getX = (i: number) =>
    data.length <= 1 ? pad.left + plotW / 2 : pad.left + (i / (data.length - 1)) * plotW;
  const getY = (val: number) => pad.top + plotH - (val / maxVal) * plotH;

  const viewsPts = data.map((d, i) => ({ x: getX(i), y: getY(d.views) }));
  const visitorsPts = data.map((d, i) => ({ x: getX(i), y: getY(d.visitors) }));

  const viewsPath = buildSmoothPath(viewsPts);
  const visitorsPath = buildSmoothPath(visitorsPts);

  const areaPath =
    viewsPts.length > 0
      ? `${viewsPath} L ${viewsPts[viewsPts.length - 1].x} ${pad.top + plotH} L ${viewsPts[0].x} ${pad.top + plotH} Z`
      : "";

  const labelStep = data.length > 12 ? 3 : data.length > 7 ? 2 : 1;
  const activePoint = hoverIdx !== null ? data[hoverIdx] : null;
  const activeX = hoverIdx !== null ? getX(hoverIdx) : 0;

  return (
    <div className="relative w-full">
      <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-white/60">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-primary-400" />
          Page Views
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-secondary-500" />
          Unique Visitors
        </span>
      </div>

      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full min-w-[320px] select-none"
          role="img"
          aria-label="Traffic line graph showing page views and unique visitors"
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id="viewsAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b8cf0" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#3b8cf0" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="visitorsAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f7941d" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#f7941d" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Grid lines & Y axis */}
          {yTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke="rgba(255,255,255,0.07)"
                  strokeDasharray={tick === 0 ? undefined : "4 4"}
                />
                <text
                  x={pad.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="rgba(255,255,255,0.4)"
                  fontSize="10"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Area fills */}
          {areaPath && (
            <motion.path
              key={`area-${data.length}`}
              d={areaPath}
              fill="url(#viewsAreaGrad)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
            />
          )}

          {/* Smooth line paths */}
          {viewsPath && (
            <motion.path
              key={`views-${data.length}`}
              d={viewsPath}
              fill="none"
              stroke="#3b8cf0"
              strokeWidth="2.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            />
          )}

          {visitorsPath && (
            <motion.path
              key={`visitors-${data.length}`}
              d={visitorsPath}
              fill="none"
              stroke="#f7941d"
              strokeWidth="2.2"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.95, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            />
          )}

          {/* X-axis labels */}
          {data.map((d, i) => {
            if (i % labelStep !== 0 && i !== data.length - 1) return null;
            return (
              <text
                key={`${d.label}-${i}`}
                x={getX(i)}
                y={height - 10}
                textAnchor="middle"
                fill="rgba(255,255,255,0.42)"
                fontSize="10"
              >
                {d.label}
              </text>
            );
          })}

          {/* Active hover crosshair & dots */}
          {hoverIdx !== null && (
            <g>
              <line
                x1={activeX}
                y1={pad.top}
                x2={activeX}
                y2={pad.top + plotH}
                stroke="rgba(255,255,255,0.2)"
                strokeDasharray="3 3"
              />
              <circle
                cx={viewsPts[hoverIdx].x}
                cy={viewsPts[hoverIdx].y}
                r="4.5"
                fill="#3b8cf0"
                stroke="#00050f"
                strokeWidth="2"
              />
              <circle
                cx={visitorsPts[hoverIdx].x}
                cy={visitorsPts[hoverIdx].y}
                r="4"
                fill="#f7941d"
                stroke="#00050f"
                strokeWidth="2"
              />
            </g>
          )}

          {/* Invisible hit zones */}
          {data.map((d, i) => {
            const x = getX(i);
            const sliceW = data.length > 1 ? plotW / (data.length - 1) : plotW;
            return (
              <rect
                key={`hit-${d.label}-${i}`}
                x={x - sliceW / 2}
                y={pad.top}
                width={sliceW}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(i)}
              />
            );
          })}
        </svg>

        {activePoint && hoverIdx !== null && (
          <div
            className="pointer-events-none absolute top-2 z-10 rounded-xl border border-white/15 bg-[#07101f]/95 px-3 py-2 text-xs shadow-xl backdrop-blur-md"
            style={{
              left: `${Math.min(82, Math.max(8, (activeX / width) * 100))}%`,
              transform: "translateX(-50%)",
            }}
          >
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/50">
              {activePoint.label}
            </p>
            <p className="mt-1 flex items-center gap-2 text-white">
              <span className="size-1.5 rounded-full bg-primary-400" />
              {activePoint.views} views
            </p>
            <p className="flex items-center gap-2 text-white/80">
              <span className="size-1.5 rounded-full bg-secondary-500" />
              {activePoint.visitors} visitors
            </p>
          </div>
        )}

        {!hasData && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <p className="rounded-full border border-white/10 bg-[#07101f]/90 px-4 py-1.5 text-xs text-white/55 backdrop-blur-sm">
              Waiting for real visitor traffic…
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
