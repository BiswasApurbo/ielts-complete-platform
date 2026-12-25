import type { ScriptLine } from "@/lib/types";

/** Turns [speaker, text] pairs into numbered lines: "l1-01", "l1-02", ... `from` is the first number. */
export function toLines(scriptId: string, from: number, rows: [speaker: string, text: string][]): ScriptLine[] {
  return rows.map(([speaker, text], i) => ({
    id: `${scriptId}-${String(from + i).padStart(2, "0")}`,
    speaker,
    text,
  }));
}
