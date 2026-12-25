/** Light list of everything that can be practised. Server pages pass it to client parts, so full texts stay out of the browser bundle. */
import type { CatalogItem } from "@/lib/focus";
import type { SkillType } from "@/lib/types";
import { getPassage, READING_DRILLS } from "./reading";
import { getScript, LISTENING_DRILLS } from "./listening";
import { WRITING_TASKS } from "./writing";
import { CUE_CARDS, PART1_SETS, PART3_SETS } from "./speaking";

export const CATALOG: CatalogItem[] = [
  ...READING_DRILLS.map((d) => ({ id: d.id, type: d.type, module: "reading" as const, title: getPassage(d.sourceId)!.title, href: `/reading/drill/${d.id}`, minutes: 12 })),
  ...LISTENING_DRILLS.map((d) => ({ id: d.id, type: d.type, module: "listening" as const, title: getScript(d.sourceId)!.title, href: `/listening/drill/${d.id}`, minutes: 12 })),
  ...WRITING_TASKS.map((t) => ({ id: t.id, type: `w${t.task}-${t.kind}` as SkillType, module: "writing" as const, title: t.title, href: `/writing/${t.id}`, minutes: t.minutes })),
  ...[...PART1_SETS, ...CUE_CARDS, ...PART3_SETS].map((s) => ({
    id: s.id, type: `s-part${s.part}` as SkillType, module: "speaking" as const, title: s.topic, href: `/speaking/${s.id}`, minutes: s.part === 1 ? 8 : 10,
  })),
];
