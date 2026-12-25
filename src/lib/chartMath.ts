/** Chart geometry. Pure, so tests can prove that what is drawn matches the data. */
import type { PieFigure, SeriesFigure } from "./types";

/** Round axis from 0 with 4 to 7 steps. */
export function axis(max: number): { max: number; ticks: number[] } {
  const rough = Math.max(max, 1) / 5;
  const pow = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= rough)!;
  const top = Math.ceil(max / step - 1e-9) * step || step;
  const n = Math.round(top / step);
  return { max: top, ticks: Array.from({ length: n + 1 }, (_, i) => Number((i * step).toFixed(6))) };
}

export interface Frame {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function seriesAxis(fig: SeriesFigure, fixedMax?: number) {
  const max = Math.max(...fig.series.flatMap((s) => s.values));
  if (fixedMax !== undefined) return axis(fixedMax);
  const a = axis(max);
  return fig.unit === "%" && a.max > 100 ? axis(100) : a;
}

export const scaleY = (v: number, max: number, f: Frame) => f.top + f.height - (v / max) * f.height;

/** Line points: first category on the left edge, last on the right edge. */
export function linePoints(values: number[], max: number, f: Frame): { x: number; y: number }[] {
  return values.map((v, i) => ({
    x: f.left + (values.length === 1 ? f.width / 2 : (i / (values.length - 1)) * f.width),
    y: scaleY(v, max, f),
  }));
}

/** Upright grouped bars with a 2px gap between neighbours. */
export function columnRects(fig: SeriesFigure, max: number, f: Frame) {
  const band = f.width / fig.categories.length;
  const bar = Math.min(34, (band * 0.76) / fig.series.length);
  return fig.series.map((s, si) =>
    s.values.map((v, ci) => {
      const y = scaleY(v, max, f);
      return {
        x: f.left + band * ci + (band - bar * fig.series.length) / 2 + bar * si + 1,
        y,
        width: bar - 2,
        height: f.top + f.height - y,
      };
    }),
  );
}

export function pieSlices(pie: PieFigure["pies"][number]) {
  const total = pie.slices.reduce((s, x) => s + x.value, 0);
  let a = 0;
  return pie.slices.map((s) => {
    const start = a;
    a += (s.value / total) * 360;
    return { ...s, start, end: a };
  });
}

/** Degrees clockwise from 12 o'clock to a point. */
export function polar(cx: number, cy: number, r: number, deg: number) {
  const t = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(t), y: cy + r * Math.sin(t) };
}

/** Break a label into lines of at most `max` characters, at spaces only. */
export function wrapLabel(text: string, max: number): string[] {
  const lines: string[] = [];
  for (const w of text.split(" ")) {
    const last = lines[lines.length - 1];
    if (last !== undefined && `${last} ${w}`.length <= max) lines[lines.length - 1] = `${last} ${w}`;
    else lines.push(w);
  }
  return lines;
}
