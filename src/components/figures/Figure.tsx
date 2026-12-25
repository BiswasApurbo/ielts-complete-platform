"use client";
import { pieSlices, polar, wrapLabel } from "@/lib/chartMath";
import type { Figure as FigureData, MapFeature, MapFigure, PieFigure, ProcessFigure, TableFigure } from "@/lib/types";
import { Legend, SERIES_COLORS, SeriesChart } from "./SeriesChart";

export function Figure({ figure }: { figure: FigureData }) {
  return (
    <figure className="panel p-4 sm:p-6">
      <figcaption className="mb-4 text-center text-lg font-bold">{figure.title}</figcaption>
      {figure.kind === "process" ? (
        <Process figure={figure} />
      ) : figure.kind === "pie" ? (
        <Pies figure={figure} />
      ) : figure.kind === "table" ? (
        <DataTable figure={figure} />
      ) : figure.kind === "map" ? (
        <Maps figure={figure} />
      ) : (
        <SeriesChart figure={figure} />
      )}
    </figure>
  );
}

function Pies({ figure }: { figure: PieFigure }) {
  // Colour follows the name, so a source has the same colour in every pie.
  const names = [...new Set(figure.pies.flatMap((p) => p.slices.map((s) => s.name)))];
  return (
    <>
      <div className="mb-4 flex justify-center"><Legend names={names} /></div>
      <div className="grid gap-6 md:grid-cols-2">
        {figure.pies.map((pie) => <Pie key={pie.title} pie={pie} names={names} unit={figure.unit} />)}
      </div>
    </>
  );
}

function Pie({ pie, names, unit }: { pie: PieFigure["pies"][number]; names: string[]; unit: string }) {
  const cx = 210, cy = 140, r = 86;
  const slices = pieSlices(pie).map((s) => {
    const mid = (s.start + s.end) / 2;
    const p = polar(cx, cy, r + 18, mid);
    return { ...s, mid, right: p.x >= cx, y: p.y, edge: polar(cx, cy, r + 2, mid) };
  });
  // Push labels apart so small neighbouring slices stay readable.
  for (const side of [true, false]) {
    const col = slices.filter((s) => s.right === side).sort((a, b) => a.y - b.y);
    for (let i = 1; i < col.length; i++) col[i].y = Math.max(col[i].y, col[i - 1].y + 32);
    const spill = col.length ? Math.max(0, col[col.length - 1].y - 262) : 0;
    for (const s of col) s.y -= spill;
    for (let i = col.length - 2; i >= 0; i--) col[i].y = Math.min(col[i].y, col[i + 1].y - 32);
  }
  return (
    <div>
      <p className="text-center font-bold">{pie.title}</p>
      <svg viewBox="0 0 420 280" role="img" aria-label={`${pie.title}: ${pie.slices.map((s) => `${s.name} ${s.value}${unit}`).join(", ")}`} className="mx-auto block w-full max-w-md">
        {slices.map((s) => {
          const a = polar(cx, cy, r, s.start);
          const b = polar(cx, cy, r, s.end);
          const lx = s.right ? cx + r + 24 : cx - r - 24;
          return (
            <g key={s.name}>
              <path d={`M${cx} ${cy}L${a.x} ${a.y}A${r} ${r} 0 ${s.end - s.start > 180 ? 1 : 0} 1 ${b.x} ${b.y}Z`} fill={SERIES_COLORS[names.indexOf(s.name)]} stroke="#17211e" strokeWidth="2" />
              <path d={`M${s.edge.x} ${s.edge.y}L${lx - (s.right ? 4 : -4)} ${s.y}`} stroke="#6f877d" fill="none" />
              <text x={lx} y={s.y - 2} fontSize="13" fill="#ebeee7" textAnchor={s.right ? "start" : "end"}>
                {s.name}
                <tspan x={lx} dy="15" fontWeight="700">{s.value}{unit}</tspan>
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function DataTable({ figure }: { figure: TableFigure }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="group" aria-label={`${figure.title}, table`}>
      <table className="w-full min-w-[34rem] border-collapse text-left">
        <thead>
          <tr>
            {figure.columns.map((c, i) => <th key={c} scope="col" className={`border-b-2 border-edge px-3 py-2 align-bottom font-bold ${i ? "text-right" : ""}`}>{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {figure.rows.map((r) => (
            <tr key={r.label} className="border-b border-line">
              <th scope="row" className="px-3 py-2.5 font-semibold">{r.label}</th>
              {r.cells.map((c, i) => <td key={i} className="px-3 py-2.5 text-right tabular-nums">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const LAND: Record<MapFeature["kind"], { fill: string; stroke: string; ink: string }> = {
  building: { fill: "#8a5a44", stroke: "#c98d72", ink: "#fff" },
  road: { fill: "#5a605e", stroke: "#5a605e", ink: "#fff" },
  water: { fill: "#1f5c8a", stroke: "#1f5c8a", ink: "#fff" },
  green: { fill: "#2c6b43", stroke: "#4f9468", ink: "#fff" },
  path: { fill: "#e0d3a8", stroke: "#e0d3a8", ink: "#1a1a14" },
  parking: { fill: "#454c63", stroke: "#8089a8", ink: "#fff" },
  sand: { fill: "#cdb377", stroke: "#cdb377", ink: "#1a1a14" },
  open: { fill: "#3c4a2c", stroke: "#73845a", ink: "#fff" },
};

function Maps({ figure }: { figure: MapFigure }) {
  const W = 420, H = 340;
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {figure.maps.map((m) => (
        <div key={m.title}>
          <p className="mb-2 text-center font-bold">{m.title}</p>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Map, ${m.title}: ${m.features.map((x) => `${x.label} (${place(x)})`).join(", ")}`} className="mx-auto block w-full max-w-xl rounded-md border border-edge">
            <rect width={W} height={H} fill="#27352b" />
            {m.features.map((x) => {
              const s = LAND[x.kind];
              const b = { x: (x.x / 100) * W, y: (x.y / 100) * H, w: (x.w / 100) * W, h: (x.h / 100) * H };
              const lines = wrapLabel(x.label, Math.max(4, Math.floor(b.w / 7.4)));
              const cy = b.y + b.h / 2 + 4.5 - ((lines.length - 1) * 15) / 2;
              return (
                <g key={x.id}>
                  <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={s.fill} stroke={s.stroke} strokeWidth="1.5" />
                  <text fontSize="13" fontWeight="600" fill={s.ink} textAnchor="middle">
                    {lines.map((l, i) => <tspan key={i} x={b.x + b.w / 2} y={cy + i * 15}>{l}</tspan>)}
                  </text>
                </g>
              );
            })}
            <g transform={`translate(${W - 18} 6)`} aria-hidden="true">
              <path d="M0 0l5 11-5-3-5 3z" fill="#fff" />
              <text y="21" fontSize="10" fontWeight="700" fill="#fff" textAnchor="middle">N</text>
            </g>
          </svg>
        </div>
      ))}
    </div>
  );
}

function place(f: MapFeature): string {
  if (f.w >= 90) return "across the whole map";
  const x = f.x + f.w / 2;
  const y = f.y + f.h / 2;
  const v = y < 36 ? "north" : y > 64 ? "south" : "";
  const h = x < 36 ? "west" : x > 64 ? "east" : "";
  return v && h ? `${v}-${h}` : v || h || "centre";
}

function Process({ figure }: { figure: ProcessFigure }) {
  const n = figure.steps.length;
  return (
    <>
      <ol className="grid gap-x-9 gap-y-9 sm:grid-cols-2 xl:grid-cols-4">
        {figure.steps.map((s, i) => (
          <li key={s.title} className="relative rounded-md border border-edge bg-board p-4">
            <div className="mb-1 flex items-center gap-2">
              <span className="grid size-7 flex-none place-items-center rounded-full bg-yellow font-bold text-board">{i + 1}</span>
              <strong>{s.title}</strong>
            </div>
            <p className="text-dust">{s.detail}</p>
            {i < n - 1 && (
              <svg aria-hidden="true" viewBox="0 0 24 24" className={`absolute top-full left-1/2 mt-1.5 size-6 -translate-x-1/2 text-yellow sm:top-1/2 sm:left-full sm:mt-0 sm:ml-1.5 sm:translate-x-0 sm:-translate-y-1/2 sm:-rotate-90 ${(i + 1) % 2 === 0 ? "sm:max-xl:hidden" : ""} ${(i + 1) % 4 === 0 ? "xl:hidden" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3v17M5 13l7 7 7-7" />
              </svg>
            )}
          </li>
        ))}
      </ol>
      {figure.cyclic && <p className="mt-4 text-center text-dust">After step {n}, the process starts again at step 1.</p>}
    </>
  );
}
