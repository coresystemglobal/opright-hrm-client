"use client";

import { useMemo, useState } from "react";

/**
 * Small SVG charts following the dataviz method: thin marks (2px lines,
 * <=24px bars with 4px rounded data-ends), recessive hairline grid, text in
 * text tokens (never series colour), a hover/focus tooltip on every chart and
 * a table view so no value is hover-only. Colours come from --color-series-N.
 */

export const SERIES = (i: number) => `var(--color-series-${(i % 8) + 1})`;

export type Point = { label: string; value: number };
export type Series = { name: string; points: Point[] };

/** Serializable value format (Server Components can't pass functions to these client charts). */
export type ValueFormat = "number" | "compact" | "percent" | { currency: string };

function formatter(f: ValueFormat = "compact") {
  if (f === "number") return (n: number) => Math.round(n).toLocaleString("en-US");
  if (f === "percent") return (n: number) => `${Math.round(n)}%`;
  if (f === "compact") return (n: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
  return (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: f.currency, notation: "compact", maximumFractionDigits: 1 }).format(n);
}

function niceMax(max: number) {
  if (max <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(max));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * pow >= max / 4) ?? 10;
  return Math.ceil(max / (step * pow)) * step * pow;
}

function Tooltip({ x, y, title, rows }: { x: string; y: string; title: string; rows: { color: string; name?: string; value: string }[] }) {
  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute z-10 min-w-[8rem] -translate-x-1/2 -translate-y-full rounded-lg border border-outline-variant/50 bg-surface-container-lowest px-sm py-xs shadow-level-2"
      style={{ left: x, top: `calc(${y} - 8px)` }}
    >
      <p className="mb-0.5 font-footnote text-[12px] text-on-surface-variant">{title}</p>
      {rows.map((r, i) => (
        <p key={i} className="flex items-center gap-xs whitespace-nowrap">
          <span className="h-[2px] w-3 rounded-full" style={{ background: r.color }} />
          <strong className="font-headline text-footnote text-on-surface">{r.value}</strong>
          {r.name && <span className="font-footnote text-[12px] text-on-surface-variant">{r.name}</span>}
        </p>
      ))}
    </div>
  );
}

function TableView({ caption, columns, rows }: { caption: string; columns: string[]; rows: (string | number)[][] }) {
  return (
    <details className="mt-sm">
      <summary className="cursor-pointer font-footnote text-footnote text-primary">View as table</summary>
      <table className="mt-xs w-full font-footnote text-footnote">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="text-left text-on-surface-variant">
            {columns.map((c) => (
              <th key={c} className="py-1 pr-md font-semibold">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody className="tabular-nums text-on-surface">
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-outline-variant/30">
              {r.map((cell, j) => (
                <td key={j} className="py-1 pr-md">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

function Legend({ items, shape }: { items: string[]; shape: "line" | "rect" }) {
  if (items.length < 2) return null;
  return (
    <ul className="mb-sm flex flex-wrap gap-md">
      {items.map((name, i) => (
        <li key={name} className="flex items-center gap-xs font-footnote text-footnote text-on-surface-variant">
          <span className={shape === "line" ? "h-[2px] w-4 rounded-full" : "h-2.5 w-2.5 rounded-sm"} style={{ background: SERIES(i) }} />
          {name}
        </li>
      ))}
    </ul>
  );
}

/** Change over time: one or more lines with a 10% area wash under the first; crosshair tooltip. */
export function TrendChart({ series, height = 220, valueFormat, area = true, label }: { series: Series[]; height?: number; valueFormat?: ValueFormat; area?: boolean; label: string }) {
  const format = formatter(valueFormat);
  const [hover, setHover] = useState<number | null>(null);
  const width = 640;
  const pad = { top: 12, right: 12, bottom: 24, left: 40 };
  const labels = series[0]?.points.map((p) => p.label) ?? [];
  const max = niceMax(Math.max(0, ...series.flatMap((s) => s.points.map((p) => p.value))));
  const x = (i: number) => pad.left + (labels.length > 1 ? (i / (labels.length - 1)) * (width - pad.left - pad.right) : 0);
  const y = (v: number) => pad.top + (1 - v / max) * (height - pad.top - pad.bottom);
  const ticks = [0, max / 2, max];

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * width;
    const i = Math.round(((px - pad.left) / (width - pad.left - pad.right)) * (labels.length - 1));
    setHover(Math.max(0, Math.min(labels.length - 1, i)));
  };

  return (
    <figure aria-label={label} className="relative">
      <Legend items={series.map((s) => s.name)} shape="line" />
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full touch-none overflow-visible"
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
          tabIndex={0}
          onFocus={() => setHover(labels.length - 1)}
          onBlur={() => setHover(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setHover((h) => Math.max(0, (h ?? 0) - 1));
            if (e.key === "ArrowRight") setHover((h) => Math.min(labels.length - 1, (h ?? -1) + 1));
          }}
          role="img"
          aria-label={`${label}. Use arrow keys to read values.`}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.left} x2={width - pad.right} y1={y(t)} y2={y(t)} style={{ stroke: "var(--color-chart-grid)" }} strokeWidth={1} />
              <text x={pad.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-on-surface-variant text-[11px] tabular-nums">
                {format(t)}
              </text>
            </g>
          ))}
          {labels.map((l, i) =>
            labels.length <= 12 || i % Math.ceil(labels.length / 12) === 0 ? (
              <text key={l + i} x={x(i)} y={height - 6} textAnchor="middle" className="fill-on-surface-variant text-[11px]">
                {l}
              </text>
            ) : null,
          )}
          {series.map((s, si) => {
            const line = s.points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.value)}`).join(" ");
            return (
              <g key={s.name}>
                {area && si === 0 && s.points.length > 1 && (
                  <path d={`${line} L${x(s.points.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} style={{ fill: SERIES(si), opacity: 0.1 }} />
                )}
                <path className="chart-path" d={line} fill="none" style={{ stroke: SERIES(si) }} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                {s.points.length > 0 && (
                  <circle cx={x(s.points.length - 1)} cy={y(s.points[s.points.length - 1].value)} r={4} style={{ fill: SERIES(si), stroke: "var(--color-surface-container-lowest)" }} strokeWidth={2} />
                )}
              </g>
            );
          })}
          {hover !== null && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={pad.top} y2={height - pad.bottom} style={{ stroke: "var(--color-outline)" }} strokeWidth={1} />
              {series.map((s, si) => (
                <circle key={s.name} cx={x(hover)} cy={y(s.points[hover]?.value ?? 0)} r={4} style={{ fill: SERIES(si), stroke: "var(--color-surface-container-lowest)" }} strokeWidth={2} />
              ))}
            </g>
          )}
        </svg>
        {hover !== null && (
          <Tooltip
            x={`${(x(hover) / width) * 100}%`}
            y={`${(y(Math.max(...series.map((s) => s.points[hover]?.value ?? 0))) / height) * 100}%`}
            title={labels[hover]}
            rows={series.map((s, si) => ({ color: SERIES(si), name: series.length > 1 ? s.name : undefined, value: format(s.points[hover]?.value ?? 0) }))}
          />
        )}
      </div>
      <TableView caption={label} columns={["", ...series.map((s) => s.name)]} rows={labels.map((l, i) => [l, ...series.map((s) => format(s.points[i]?.value ?? 0))])} />
    </figure>
  );
}

/** Magnitude by category: horizontal bars sorted by value, value at the tip. */
export function BarList({ data, valueFormat = "number", label, colorIndex = 0 }: { data: Point[]; valueFormat?: ValueFormat; label: string; colorIndex?: number }) {
  const format = formatter(valueFormat);
  const sorted = useMemo(() => [...data].sort((a, b) => b.value - a.value), [data]);
  const max = Math.max(1, ...sorted.map((d) => d.value));
  return (
    <figure aria-label={label}>
      <ul className="flex flex-col gap-sm">
        {sorted.map((d) => (
          <li key={d.label} className="group" tabIndex={0} aria-label={`${d.label}: ${format(d.value)}`}>
            <div className="mb-1 flex justify-between gap-sm font-footnote text-footnote">
              <span className="truncate text-on-surface">{d.label}</span>
              <span className="tabular-nums text-on-surface-variant">{format(d.value)}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-r-[4px] bg-surface-container-high">
              <div className="h-full rounded-r-[4px] transition-opacity group-hover:opacity-80 group-focus:opacity-80" style={{ width: `${(d.value / max) * 100}%`, background: SERIES(colorIndex) }} />
            </div>
          </li>
        ))}
      </ul>
      <TableView caption={label} columns={["Category", "Value"]} rows={sorted.map((d) => [d.label, format(d.value)])} />
    </figure>
  );
}

/** Magnitude over discrete periods: columns (<=24px) rising from one baseline, per-column tooltip. */
export function ColumnChart({ data, height = 200, valueFormat, label, colorIndex = 0 }: { data: Point[]; height?: number; valueFormat?: ValueFormat; label: string; colorIndex?: number }) {
  const format = formatter(valueFormat);
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(0, ...data.map((d) => d.value)));
  return (
    <figure aria-label={label} className="relative">
      <div className="relative flex items-end gap-[2px] border-b border-[var(--color-chart-grid)]" style={{ height }}>
        {data.map((d, i) => (
          <div
            key={d.label}
            className="relative flex h-full flex-1 cursor-default items-end justify-center outline-none"
            tabIndex={0}
            onPointerEnter={() => setHover(i)}
            onPointerLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            aria-label={`${d.label}: ${format(d.value)}`}
          >
            <div
              className="w-full max-w-[24px] rounded-t-[4px] transition-opacity"
              style={{ height: `${max ? (d.value / max) * 100 : 0}%`, background: SERIES(colorIndex), opacity: hover === null || hover === i ? 1 : 0.55 }}
            />
            {hover === i && <Tooltip x="50%" y={`${100 - (max ? (d.value / max) * 100 : 0)}%`} title={d.label} rows={[{ color: SERIES(colorIndex), value: format(d.value) }]} />}
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-[2px]">
        {data.map((d) => (
          <span key={d.label} className="flex-1 truncate text-center font-footnote text-[11px] text-on-surface-variant">
            {d.label}
          </span>
        ))}
      </div>
      <TableView caption={label} columns={["Period", "Value"]} rows={data.map((d) => [d.label, format(d.value)])} />
    </figure>
  );
}

/** Part-to-whole for a few categories: one stacked bar with 2px surface gaps and a legend. */
export function StackedBar({ data, label, valueFormat = "number" }: { data: Point[]; label: string; valueFormat?: ValueFormat }) {
  const format = formatter(valueFormat);
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  return (
    <figure aria-label={label}>
      <div className="flex h-4 gap-[2px] overflow-hidden rounded-[4px]">
        {data.map((d, i) => (
          <div key={d.label} title={`${d.label}: ${format(d.value)}`} style={{ width: `${(d.value / total) * 100}%`, background: SERIES(i) }} />
        ))}
      </div>
      <ul className="mt-sm flex flex-wrap gap-x-md gap-y-xs">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-xs font-footnote text-footnote text-on-surface-variant">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: SERIES(i) }} />
            {d.label} <span className="tabular-nums text-on-surface">{format(d.value)}</span> ({Math.round((d.value / total) * 100)}%)
          </li>
        ))}
      </ul>
    </figure>
  );
}
