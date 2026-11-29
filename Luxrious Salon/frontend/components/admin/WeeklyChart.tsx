"use client";

import { useState } from "react";
import { formatShortDate } from "@/lib/admin/format";

// Booking requests per week — one series, so one colour, no legend (the card title names it).
// Bars use #B05A64: the brand's dusty rose, deepened just enough to pass the chart colour checks.

interface WeeklyChartProps {
  weeks: { weekStart: string; requests: number }[];
}

const W = 640;
const H = 240;
const M = { top: 16, right: 8, bottom: 30, left: 34 };
const BAR_COLOR = "var(--color-rose-chart)";

/** Rounds the axis top up so 0, half and top are all whole numbers (minimum 4). */
function niceMax(value: number): number {
  if (value <= 4) return 4;
  const step = value <= 10 ? 1 : value <= 25 ? 5 : value <= 50 ? 10 : Math.pow(10, Math.floor(Math.log10(value)));
  return Math.ceil(value / (2 * step)) * 2 * step;
}

export function WeeklyChart({ weeks }: WeeklyChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(0, ...weeks.map((w) => w.requests)));
  const ticks = [0, max / 2, max].filter((t) => Number.isInteger(t));
  const plotW = W - M.left - M.right;
  const plotH = H - M.top - M.bottom;
  const slot = plotW / Math.max(1, weeks.length);
  const barW = Math.min(44, slot * 0.56);
  const y = (v: number) => M.top + plotH - (v / max) * plotH;
  const allZero = weeks.every((w) => w.requests === 0);
  const activeWeek = active !== null ? weeks[active] : null;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Bar chart of booking requests per week for the last 8 weeks. The table below has the same numbers.">
        {/* Recessive grid + axis labels */}
        {ticks.map((t) => (
          <g key={t}>
            <line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} stroke="currentColor" className={t === 0 ? "text-cocoa/30" : "text-cocoa/10"} />
            <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-cocoa/55 text-[11px]">
              {t}
            </text>
          </g>
        ))}

        {weeks.map((week, i) => {
          const cx = M.left + slot * i + slot / 2;
          const top = y(week.requests);
          const height = M.top + plotH - top;
          const r = Math.min(4, height / 2, barW / 2);
          const x0 = cx - barW / 2;
          const x1 = cx + barW / 2;
          const base = M.top + plotH;
          return (
            <g key={week.weekStart}>
              {active === i && <rect x={M.left + slot * i + 2} y={M.top} width={slot - 4} height={plotH} rx="6" className="fill-cocoa/4" />}
              {height > 0 && (
                // 4px rounded top, square bottom anchored to the baseline
                <path
                  d={`M${x0},${base} V${top + r} Q${x0},${top} ${x0 + r},${top} H${x1 - r} Q${x1},${top} ${x1},${top + r} V${base} Z`}
                  fill={BAR_COLOR}
                />
              )}
              <text x={cx} y={H - 10} textAnchor="middle" className="fill-cocoa/60 text-[11px]">
                {formatShortDate(week.weekStart)}
              </text>
              {/* Hit target: the whole column, bigger than the bar */}
              <rect
                x={M.left + slot * i}
                y={M.top}
                width={slot}
                height={plotH}
                fill="transparent"
                tabIndex={0}
                aria-label={`Week of ${formatShortDate(week.weekStart)}: ${week.requests} request${week.requests === 1 ? "" : "s"}`}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="cursor-default outline-none"
              />
            </g>
          );
        })}
      </svg>

      {activeWeek && active !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg bg-cocoa px-3 py-2 text-xs whitespace-nowrap text-cream shadow-lg"
          style={{ left: `${((M.left + slot * active + slot / 2) / W) * 100}%` }}
        >
          <p className="text-cream/70">Week of {formatShortDate(activeWeek.weekStart)}</p>
          <p className="text-sm font-semibold">
            {activeWeek.requests} request{activeWeek.requests === 1 ? "" : "s"}
          </p>
        </div>
      )}

      {allZero && (
        <p className="absolute inset-x-0 top-1/3 text-center text-sm text-cocoa/60">No booking requests in the last 8 weeks yet.</p>
      )}

      {/* Same data as a table, for screen readers */}
      <table className="sr-only">
        <caption>Booking requests per week</caption>
        <thead>
          <tr>
            <th scope="col">Week starting</th>
            <th scope="col">Requests</th>
          </tr>
        </thead>
        <tbody>
          {weeks.map((w) => (
            <tr key={w.weekStart}>
              <td>{formatShortDate(w.weekStart)}</td>
              <td>{w.requests}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
