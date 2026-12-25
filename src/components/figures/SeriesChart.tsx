"use client";
import { useEffect, useRef, useState } from "react";
import { columnRects, linePoints, scaleY, seriesAxis, wrapLabel, type Frame } from "@/lib/chartMath";
import type { SeriesFigure } from "@/lib/types";

/** Validated for colour-blind separation on the panel colour, used in this fixed order. */
export const SERIES_COLORS = ["#338ced", "#e76624", "#00a888", "#d28e05", "#e24d8b"];
const DASH = [undefined, "7 4", "2 4", "10 3 2 3"];
const INK = "#ebeee7";
const DUST = "#a9b8b0";
const GRID = "#2f3f39";

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(260, Math.floor(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, width };
}

function Mark({ shape, x, y, color }: { shape: number; x: number; y: number; color: string }) {
  const common = { fill: color, stroke: "#17211e", strokeWidth: 2 };
  if (shape === 1) return <rect x={x - 4.5} y={y - 4.5} width="9" height="9" {...common} />;
  if (shape === 2) return <path d={`M${x} ${y - 6}l5.5 10h-11z`} {...common} />;
  if (shape === 3) return <path d={`M${x} ${y - 6}l6 6-6 6-6-6z`} {...common} />;
  return <circle cx={x} cy={y} r="5" {...common} />;
}

export function Legend({ names, lines }: { names: string[]; lines?: boolean }) {
  return (
    <ul aria-label="Legend" className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
      {names.map((n, i) => (
        <li key={n} className="flex items-center gap-2">
          <svg aria-hidden="true" width={lines ? 30 : 14} height="14">
            {lines ? (
              <>
                <path d="M0 7h30" stroke={SERIES_COLORS[i]} strokeWidth="2" strokeDasharray={DASH[i]} />
                <Mark shape={i} x={15} y={7} color={SERIES_COLORS[i]} />
              </>
            ) : (
              <rect width="14" height="14" rx="3" fill={SERIES_COLORS[i]} />
            )}
          </svg>
          {n}
        </li>
      ))}
    </ul>
  );
}

const say = (v: number, unit: string) => (unit === "%" ? `${v}%` : `${v} ${unit}`);

export function SeriesChart({ figure, yMax, height = 340 }: { figure: SeriesFigure; yMax?: number; height?: number }) {
  const { ref, width } = useWidth();
  const [at, setAt] = useState<number | null>(null);
  const { categories, series, unit, kind } = figure;
  const ax = seriesAxis(figure, yMax);
  const sideways = kind === "bar" && width < 520;
  const n = categories.length;
  const f: Frame = { left: 52, top: 14, width: width - 52 - 26, height: height - 14 - 58 };
  const show = (i: number | null) => setAt(i === null ? null : Math.max(0, Math.min(n - 1, i)));

  const step = f.width / (kind === "line" ? Math.max(1, n - 1) : n);
  const labelEvery = Math.max(1, Math.ceil(46 / step));

  return (
    <div ref={ref} className="min-w-0">
      {series.length > 1 && <div className="mb-3"><Legend names={series.map((s) => s.name)} lines={kind === "line"} /></div>}
      <div
        className="relative"
        tabIndex={0}
        role="group"
        aria-label={`${figure.title}. Use the left and right arrow keys to read values.`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowDown") show(at === null ? 0 : at + 1);
          else if (e.key === "ArrowLeft" || e.key === "ArrowUp") show(at === null ? n - 1 : at - 1);
          else if (e.key === "Escape") show(null);
          else return;
          e.preventDefault();
        }}
        onBlur={() => show(null)}
        onPointerLeave={() => show(null)}
      >
        {sideways ? (
          <SidewaysBars figure={figure} max={ax.max} ticks={ax.ticks} width={width} at={at} onAt={show} />
        ) : (
          <svg width={width} height={height} aria-hidden="true" className="block">
            {ax.ticks.map((t) => {
              const y = scaleY(t, ax.max, f);
              return (
                <g key={t}>
                  <line x1={f.left} x2={f.left + f.width} y1={y} y2={y} stroke={t === 0 ? "#6f877d" : GRID} />
                  <text x={f.left - 8} y={y + 4} textAnchor="end" fontSize="12.5" fill={DUST}>{t}</text>
                </g>
              );
            })}
            <text x={13} y={f.top + f.height / 2} fontSize="13" fill={INK} textAnchor="middle" transform={`rotate(-90 13 ${f.top + f.height / 2})`}>{figure.yLabel}</text>
            <text x={f.left + f.width / 2} y={height - 6} fontSize="13" fill={INK} textAnchor="middle">{figure.xLabel}</text>
            {categories.map((c, i) => {
              if (i % labelEvery !== 0) return null;
              const x = kind === "line" ? linePoints(categories.map(() => 0), 1, f)[i].x : f.left + step * (i + 0.5);
              return (
                <text key={i} x={x} y={f.top + f.height + 17} fontSize="12.5" fill={DUST} textAnchor="middle">
                  {(kind === "bar" ? wrapLabel(c, Math.max(8, Math.floor(step / 6.6))) : [c]).map((l, k) => <tspan key={k} x={x} dy={k ? 13 : 0}>{l}</tspan>)}
                </text>
              );
            })}
            {kind === "line" ? (
              <>
                {at !== null && <line x1={linePoints(series[0].values, ax.max, f)[at].x} x2={linePoints(series[0].values, ax.max, f)[at].x} y1={f.top} y2={f.top + f.height} stroke={DUST} />}
                {series.map((s, si) => {
                  const pts = linePoints(s.values, ax.max, f);
                  return (
                    <g key={s.name}>
                      <polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={SERIES_COLORS[si]} strokeWidth="2" strokeDasharray={DASH[si]} strokeLinejoin="round" />
                      {pts.map((p, i) => <Mark key={i} shape={si} x={p.x} y={p.y} color={SERIES_COLORS[si]} />)}
                    </g>
                  );
                })}
              </>
            ) : (
              columnRects(figure, ax.max, f).map((bars, si) => (
                <g key={series[si].name}>
                  {bars.map((b, ci) => {
                    const r = Math.min(4, b.height, b.width / 2);
                    return (
                      <g key={ci} opacity={at === null || at === ci ? 1 : 0.55}>
                        <path d={`M${b.x} ${b.y + b.height}V${b.y + r}q0 ${-r} ${r} ${-r}h${b.width - 2 * r}q${r} 0 ${r} ${r}V${b.y + b.height}z`} fill={SERIES_COLORS[si]} />
                        <text x={b.x + b.width / 2} y={b.y - 5} fontSize="11.5" fill={INK} textAnchor="middle">{series[si].values[ci]}</text>
                      </g>
                    );
                  })}
                </g>
              ))
            )}
            {categories.map((_, i) => (
              <rect
                key={i}
                x={kind === "line" ? f.left + step * (i - 0.5) : f.left + step * i}
                y={f.top}
                width={step}
                height={f.height}
                fill="transparent"
                onPointerEnter={() => show(i)}
                onPointerDown={() => show(i)}
              />
            ))}
          </svg>
        )}
        {at !== null && (
          <div
            role="status"
            className="pointer-events-none absolute top-2 z-10 rounded-md border border-edge bg-board px-3 py-2 text-sm shadow-lg"
            style={at < n / 2 ? { right: 8 } : { left: sideways ? 8 : f.left + 8 }}
          >
            <strong>{categories[at]}</strong>
            {series.map((s) => <div key={s.name}>{series.length > 1 ? `${s.name}: ` : ""}{say(s.values[at], unit)}</div>)}
          </div>
        )}
      </div>
      <ul className="sr-only">
        {series.map((s) => <li key={s.name}>{s.name}: {s.values.map((v, i) => `${categories[i]} ${say(v, unit)}`).join(", ")}</li>)}
      </ul>
    </div>
  );
}

/** Phone version of the bar chart: long names get their own line. */
function SidewaysBars({ figure, max, ticks, width, at, onAt }: { figure: SeriesFigure; max: number; ticks: number[]; width: number; at: number | null; onAt: (i: number) => void }) {
  const barH = 15;
  const group = 20 + figure.series.length * (barH + 2) + 12;
  const left = 2;
  const w = width - left - 34;
  const h = group * figure.categories.length;
  const x = (v: number) => left + (v / max) * w;
  return (
    <svg width={width} height={h + 44} aria-hidden="true" className="block">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1="0" y2={h} stroke={t === 0 ? "#6f877d" : GRID} />
          <text x={x(t)} y={h + 15} fontSize="12" fill={DUST} textAnchor={t === 0 ? "start" : "middle"}>{t}</text>
        </g>
      ))}
      <text x={left + w / 2} y={h + 36} fontSize="13" fill={INK} textAnchor="middle">{figure.yLabel}</text>
      {figure.categories.map((c, ci) => (
        <g key={c} opacity={at === null || at === ci ? 1 : 0.55} onPointerDown={() => onAt(ci)}>
          <rect x="0" y={ci * group} width={width} height={group} fill="transparent" />
          <text x={left + 3} y={ci * group + 14} fontSize="13" fill={INK}>{c}</text>
          {figure.series.map((s, si) => {
            const y = ci * group + 20 + si * (barH + 2);
            const len = Math.max(1, x(s.values[ci]) - left);
            const r = Math.min(4, len / 2);
            return (
              <g key={s.name}>
                <path d={`M${left} ${y}h${len - r}q${r} 0 ${r} ${r}v${barH - 2 * r}q0 ${r} ${-r} ${r}H${left}z`} fill={SERIES_COLORS[si]} />
                <text x={left + len + 5} y={y + 12} fontSize="12" fill={INK}>{s.values[ci]}</text>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
