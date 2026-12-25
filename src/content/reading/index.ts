import type { Drill, Passage } from "@/lib/types";
import * as p1 from "./p1";
import * as p2 from "./p2";
import * as p3 from "./p3";
import * as p4 from "./p4";
import * as p5 from "./p5";

export { READING_GUIDES } from "./guides";
export type { ReadingGuide } from "./guides";

const sources = [p1, p2, p3, p4, p5];

export const PASSAGES: Passage[] = sources.map((s) => s.passage);
export const READING_DRILLS: Drill[] = sources.flatMap((s) => s.drills);

export function getPassage(id: string): Passage | undefined {
  return PASSAGES.find((p) => p.id === id);
}

export function getReadingDrill(id: string): Drill | undefined {
  return READING_DRILLS.find((d) => d.id === id);
}
