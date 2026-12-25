import { describe, expect, it } from "vitest";
import {
  getListeningDrill,
  getScript,
  LISTENING_DRILLS,
  LISTENING_GUIDES,
  SCRIPTS,
  SPELLING_WORDS,
} from "@/content/listening";
import { LISTENING_TYPES, TRAPS } from "@/lib/labels";
import { maxMarks } from "@/lib/marking";
import { scriptSource, validateDrill } from "@/lib/validateContent";

const words = (t: string) => t.split(/\s+/).filter(Boolean).length;
const unique = (ids: string[]) => expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);

describe("listening content", () => {
  it.each(LISTENING_DRILLS.map((d) => [d.id, d] as const))("%s has a proved answer key", (_id, d) => {
    const script = getScript(d.sourceId);
    expect(script).toBeDefined();
    expect(validateDrill(d, scriptSource(script!))).toEqual([]);
    expect(d.module).toBe("listening");
    for (const q of d.questions) expect(TRAPS[q.trap]).toBeDefined();
  });

  it("uses unique ids", () => {
    unique(SCRIPTS.map((s) => s.id));
    unique(SCRIPTS.flatMap((s) => s.segments.map((g) => g.id)));
    unique(SCRIPTS.flatMap((s) => s.segments.flatMap((g) => g.lines.map((l) => l.id))));
    unique(LISTENING_DRILLS.map((d) => d.id));
    unique(LISTENING_DRILLS.flatMap((d) => d.questions.map((q) => q.id)));
  });

  it("puts every drill in exactly one segment of its own script", () => {
    const placed = SCRIPTS.flatMap((s) => s.segments.flatMap((g) => g.drillIds.map((id) => ({ id, script: s.id }))));
    unique(placed.map((p) => p.id));
    expect(placed.map((p) => p.id).sort()).toEqual(LISTENING_DRILLS.map((d) => d.id).sort());
    for (const p of placed) expect(getListeningDrill(p.id)?.sourceId).toBe(p.script);
  });

  it("keeps evidence inside the drill's segment, in question order for gap-fill and multiple choice", () => {
    for (const g of SCRIPTS.flatMap((s) => s.segments)) {
      for (const d of g.drillIds.map((id) => getListeningDrill(id)!)) {
        const at = d.questions.map((q) => {
          const i = g.lines.findIndex((l) => l.id === q.evidence.ref);
          expect(i, `${q.id} evidence is outside ${g.id}`).toBeGreaterThanOrEqual(0);
          return i * 1000 + g.lines[i].text.indexOf(q.evidence.quote);
        });
        if (d.type !== "l-matching") expect(at, d.id).toEqual([...at].sort((a, b) => a - b));
      }
    }
  });

  it.each(SCRIPTS.map((s) => [s.id, s] as const))("%s has the right size and shape", (_id, s) => {
    const drills = LISTENING_DRILLS.filter((d) => d.sourceId === s.id);
    expect(drills.flatMap((d) => d.questions).reduce((n, q) => n + maxMarks(q), 0)).toBe(10);
    const lines = s.segments.flatMap((g) => g.lines);
    const total = lines.reduce((n, l) => n + words(l.text), 0);
    expect(total).toBeGreaterThanOrEqual(550);
    expect(total).toBeLessThanOrEqual(800);
    const speakers = s.speakers.map((p) => p.id);
    for (const l of lines) {
      expect(words(l.text), l.id).toBeLessThanOrEqual(45);
      expect(speakers, l.id).toContain(l.speaker);
    }
    for (const id of speakers) expect(lines.some((l) => l.speaker === id)).toBe(true);
    expect(s.segments.length).toBeGreaterThanOrEqual(2);
    if (s.speakers.length > 1) for (const g of s.segments) expect(g.lines.length, g.id).toBeGreaterThanOrEqual(10);
  });

  it("covers every section and drill type", () => {
    for (const n of [1, 2, 3, 4]) expect(SCRIPTS.filter((s) => s.section === n)).toHaveLength(2);
    for (const t of LISTENING_TYPES) {
      expect(LISTENING_DRILLS.filter((d) => d.type === t).length).toBeGreaterThanOrEqual(5);
      expect(LISTENING_GUIDES[t].steps.length).toBeGreaterThanOrEqual(4);
    }
    expect(LISTENING_DRILLS.some((d) => d.questions.some((q) => q.choose === 2 && q.options?.length === 5))).toBe(true);
    for (const d of LISTENING_DRILLS.filter((x) => x.type === "l-matching")) {
      expect(d.options!.length).toBeGreaterThan(d.questions.length);
    }
  });

  it("has no em dashes", () => {
    expect(JSON.stringify([SCRIPTS, LISTENING_DRILLS, LISTENING_GUIDES, SPELLING_WORDS])).not.toContain("\u2014");
  });

  it("has a useful spelling list", () => {
    unique(SPELLING_WORDS.map((w) => w.id));
    expect(SPELLING_WORDS.length).toBeGreaterThanOrEqual(60);
    expect(new Set(SPELLING_WORDS.map((w) => w.group)).size).toBeGreaterThanOrEqual(5);
    for (const w of SPELLING_WORDS) expect(w.hint.toLowerCase().split(/\W+/), w.id).not.toContain(w.word.toLowerCase());
  });
});
