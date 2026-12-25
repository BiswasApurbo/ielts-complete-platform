import type { Attempt, Drill, MarkStatus, SkillType, TrapId } from "@/lib/types";
import { moduleOf } from "@/lib/labels";

export const T0 = Date.UTC(2026, 0, 1, 12);
export const DAY = 86_400_000;
let n = 0;

export function attempt(type: SkillType, score: number, total: number, day = 0, extra: Partial<Attempt> = {}): Attempt {
  const mod = moduleOf(type);
  return {
    id: `a${n++}`, module: mod, type, itemId: `${type}-x`,
    basis: mod === "writing" || mod === "speaking" ? "self" : "marked",
    finishedAt: T0 + day * DAY, seconds: 60, score, total, ...extra,
  };
}

export const result = (questionId: string, status: MarkStatus, trap: TrapId = "synonym-swap", max = 1) => ({
  questionId, given: ["x"], status, marks: status === "correct" ? max : 0, maxMarks: max, trap,
});

export function drill(part: Partial<Drill> & Pick<Drill, "type">, answers: string[][]): Drill {
  return {
    id: "d", module: "reading", sourceId: "p", title: "t", instructions: "i",
    questions: answers.map((answer, i) => ({
      id: `q${i + 1}`, prompt: "____", answer, evidence: { ref: "A", quote: "" }, explanation: "", trap: "synonym-swap",
    })),
    ...part,
  };
}
