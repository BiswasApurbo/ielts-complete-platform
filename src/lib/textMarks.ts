/** Highlight and underline ranges inside a passage paragraph. Pure. */
import type { TextMark } from "./types";

export type MarkStyle = TextMark["style"];

/** Add a range. Touching or overlapping ranges of the same style become one. */
export function addMark(marks: TextMark[], m: Omit<TextMark, "id">): TextMark[] {
  if (m.end <= m.start) return marks;
  let { start, end } = m;
  const keep: TextMark[] = [];
  for (const x of marks) {
    if (x.ref === m.ref && x.style === m.style && x.start <= end && x.end >= start) {
      start = Math.min(start, x.start);
      end = Math.max(end, x.end);
    } else keep.push(x);
  }
  return [...keep, { ref: m.ref, style: m.style, start, end, id: `${m.ref}:${m.style}:${start}-${end}` }];
}

/** Remove marks inside a range, cutting marks that are only partly covered. */
export function clearRange(marks: TextMark[], ref: string, start: number, end: number): TextMark[] {
  return marks.flatMap((x) => {
    if (x.ref !== ref || x.end <= start || x.start >= end) return [x];
    const out: TextMark[] = [];
    const part = (s: number, e: number) => out.push({ ...x, start: s, end: e, id: `${ref}:${x.style}:${s}-${e}` });
    if (x.start < start) part(x.start, start);
    if (x.end > end) part(end, x.end);
    return out;
  });
}

export interface Segment {
  start: number;
  end: number;
  highlight: boolean;
  underline: boolean;
  evidence: boolean;
}

/** Cut a paragraph into runs with the same look. `cuts` adds extra borders, for example sentences. */
export function segments(
  length: number,
  marks: TextMark[],
  evidence: { start: number; end: number }[] = [],
  cuts: number[] = [],
): Segment[] {
  const edges = new Set([0, length, ...cuts]);
  for (const r of [...marks, ...evidence]) {
    edges.add(Math.max(0, Math.min(length, r.start)));
    edges.add(Math.max(0, Math.min(length, r.end)));
  }
  const list = [...edges].sort((a, b) => a - b);
  const inside = (r: { start: number; end: number }, s: number, e: number) => r.start <= s && r.end >= e;
  return list.slice(0, -1).map((start, i) => {
    const end = list[i + 1];
    return {
      start,
      end,
      highlight: marks.some((m) => m.style === "highlight" && inside(m, start, end)),
      underline: marks.some((m) => m.style === "underline" && inside(m, start, end)),
      evidence: evidence.some((m) => inside(m, start, end)),
    };
  });
}

/** Sentence ranges. Good enough for edited prose: splits after . ! ? followed by a space and a capital, quote or digit. */
export function sentences(text: string): { start: number; end: number }[] {
  const out: { start: number; end: number }[] = [];
  const re = /[.!?]["'\u2019\u201d)]*\s+(?=["'\u2018\u201c(]?[A-Z0-9])/g;
  let start = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const before = text.slice(start, m.index);
    if (/\b(Dr|Mr|Mrs|Ms|Prof|St|e\.g|i\.e|etc|c|approx|No)$/.test(before)) continue;
    const end = m.index + m[0].trimEnd().length;
    out.push({ start, end });
    start = m.index + m[0].length;
  }
  if (start < text.length) out.push({ start, end: text.length });
  return out;
}

/** "sentence 3" or "sentences 3-4" for a quote inside a paragraph. */
export function sentenceNumber(text: string, quote: string): string {
  const at = text.indexOf(quote);
  if (at < 0) return "";
  const s = sentences(text);
  const first = s.findIndex((x) => at < x.end) + 1;
  const last = s.findIndex((x) => at + quote.length <= x.end) + 1 || s.length;
  return first === last ? `sentence ${first}` : `sentences ${first}-${last}`;
}
