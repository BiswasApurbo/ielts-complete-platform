/**
 * Structural proof that every answer key agrees with its source text.
 * Runs in the unit tests, so wrong content can never be built green.
 */
import { countAnswerWords, inputKind, isOverLimit, normaliseAnswer } from "./marking";
import type { Drill, Passage, ListeningScript } from "./types";

type Source = { id: string; blocks: { ref: string; text: string }[] };

export const passageSource = (p: Passage): Source => ({
  id: p.id,
  blocks: p.paragraphs.map((x) => ({ ref: x.label, text: x.text })),
});
export const scriptSource = (s: ListeningScript): Source => ({
  id: s.id,
  blocks: s.segments.flatMap((g) => g.lines.map((l) => ({ ref: l.id, text: l.text }))),
});

const gapNumbers = (t: string) => [...t.matchAll(/\[\[(\d+)\]\]/g)].map((m) => Number(m[1]));

export function validateDrill(drill: Drill, source: Source): string[] {
  const errors: string[] = [];
  const kind = inputKind(drill);
  const err = (id: string, m: string) => errors.push(`${drill.id} / ${id}: ${m}`);
  if (drill.sourceId !== source.id) err("drill", `source ${drill.sourceId} is not ${source.id}`);
  if (drill.questions.length < 3) err("drill", "needs at least 3 questions");

  const gapText = drill.body ?? drill.diagram?.parts.map((p) => p.text).join("\n");
  if (gapText !== undefined) {
    const gaps = gapNumbers(gapText);
    const want = drill.questions.map((_, i) => i + 1);
    if (gaps.join() !== want.join()) err("drill", `gaps ${gaps.join()} do not match questions 1-${want.length} in order`);
  }
  if (drill.type === "diagram-labelling" && !drill.diagram) err("drill", "diagram missing");
  if (drill.type === "summary-completion" && !drill.body) err("drill", "summary body missing");
  if (kind === "text" && drill.maxWords === undefined) err("drill", "maxWords missing");

  const listKeys = drill.options?.map((o) => o.key) ?? [];
  if (new Set(listKeys).size !== listKeys.length) err("drill", "duplicate option keys");
  if (kind === "list" && !drill.reuse) {
    const used = drill.questions.flatMap((q) => q.answer);
    if (new Set(used).size !== used.length) err("drill", "an option is used twice but reuse is not set");
  }

  for (const q of drill.questions) {
    const block = source.blocks.find((b) => b.ref === q.evidence.ref);
    if (!block) {
      err(q.id, `evidence ref ${q.evidence.ref} not found`);
      continue;
    }
    if (!q.evidence.quote || !block.text.includes(q.evidence.quote)) err(q.id, "evidence quote is not in the source text");
    if (q.explanation.length < 30) err(q.id, "explanation too short");
    if (q.answer.length === 0) err(q.id, "no answer");

    if (kind === "text") {
      const quote = ` ${normaliseAnswer(q.evidence.quote)} `;
      if (!quote.includes(` ${normaliseAnswer(q.answer[0])} `)) err(q.id, `answer "${q.answer[0]}" is not inside its evidence quote`);
      for (const a of q.answer) {
        if (countAnswerWords(a) === 0) err(q.id, "empty accepted answer");
        if (isOverLimit(a, drill)) err(q.id, `accepted answer "${a}" breaks the word limit`);
      }
      if (gapText === undefined && drill.type !== "short-answer" && !q.prompt.includes("____")) err(q.id, "gap ____ missing in prompt");
    }
    if (kind === "tfng" && !["TRUE", "FALSE", "NOT GIVEN"].includes(q.answer[0])) err(q.id, "bad TFNG key");
    if (kind === "letters") {
      const keys = q.options?.map((o) => o.key) ?? [];
      if (keys.length < 3) err(q.id, "needs at least 3 options");
      if (new Set(keys).size !== keys.length) err(q.id, "duplicate option keys");
      if (q.answer.some((a) => !keys.includes(a))) err(q.id, "answer key not in options");
      if (q.answer.length !== (q.choose ?? 1)) err(q.id, "answer count does not match choose");
    }
    if (kind === "list" && q.answer.some((a) => !listKeys.includes(a))) err(q.id, "answer key not in list");
    if (drill.type === "matching-information" && q.answer[0] !== q.evidence.ref) err(q.id, "answer paragraph is not the evidence paragraph");
    if (drill.type === "matching-headings" && q.prompt !== `Paragraph ${q.evidence.ref}`) err(q.id, "prompt must name the evidence paragraph");
  }
  if (drill.type === "matching-headings" && listKeys.length < drill.questions.length + 2) err("drill", "needs at least 2 spare headings");
  if (drill.type === "tfng" && new Set(drill.questions.map((q) => q.answer[0])).size < 3) err("drill", "must use all of TRUE, FALSE, NOT GIVEN");
  return errors;
}
