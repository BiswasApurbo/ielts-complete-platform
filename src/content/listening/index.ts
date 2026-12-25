import type { Drill, ListeningScript } from "@/lib/types";
import * as s1 from "./s1";
import * as s2 from "./s2";
import * as s3 from "./s3";
import * as s4 from "./s4";
import * as s5 from "./s5";
import * as s6 from "./s6";
import * as s7 from "./s7";
import * as s8 from "./s8";

export { LISTENING_GUIDES, type ListeningGuide } from "./guides";
export { SPELLING_WORDS, type SpellingWord } from "./spelling";

const ALL = [s1, s2, s3, s4, s5, s6, s7, s8];

export const SCRIPTS: ListeningScript[] = ALL.map((s) => s.script);
export const LISTENING_DRILLS: Drill[] = ALL.flatMap((s) => s.drills);

export const getScript = (id: string): ListeningScript | undefined => SCRIPTS.find((s) => s.id === id);
export const getListeningDrill = (id: string): Drill | undefined => LISTENING_DRILLS.find((d) => d.id === id);
