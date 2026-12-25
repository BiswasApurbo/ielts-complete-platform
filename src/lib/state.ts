/** Saved state: shape, defaults and safe loading. Pure, so import/export can be tested without a browser. */
import { isDay, type Day } from "./dates";
import type { CardState } from "./leitner";
import type { StudyPlan } from "./plan";
import type { Answers } from "./marking";
import type { Attempt, ModuleId, TextMark } from "./types";
import { TYPE_LABELS } from "./labels";

export const STATE_VERSION = 1;
export const STORAGE_KEY = "ielts-complete-platform";

export interface Settings {
  timers: boolean;
  voiceURI: string | null;
  rate: number;
  modules: Record<ModuleId, boolean>;
  passageSize: "small" | "normal" | "large";
  /** Play each recording once only, like the exam. */
  playOnce: boolean;
}

/** Unfinished work on one drill or full set. */
export interface Draft {
  answers: Answers;
  marks: TextMark[];
  seconds: number;
  updatedAt: number;
}

export interface Essay {
  id: string;
  taskId: string;
  text: string;
  words: number;
  savedAt: number;
  seconds: number;
  checklist: string[];
}

export interface SpeakingReview {
  id: string;
  itemId: string;
  at: number;
  checked: string[];
  note: string;
}

export interface AppState {
  version: number;
  settings: Settings;
  attempts: Attempt[];
  drafts: Record<string, Draft>;
  essays: Essay[];
  essayDrafts: Record<string, { text: string; seconds: number; checklist: string[] }>;
  speakingReviews: SpeakingReview[];
  plan: StudyPlan | null;
  /** Shown once after missed work was moved. */
  planNotice: { moved: number; on: Day } | null;
  vocab: Record<string, CardState>;
  spelling: Record<string, { right: number; wrong: number }>;
  activeDays: Day[];
}

export const DEFAULT_SETTINGS: Settings = {
  timers: true,
  voiceURI: null,
  rate: 0.95,
  modules: { reading: true, listening: true, writing: true, speaking: true },
  passageSize: "normal",
  playOnce: false,
};

export const EMPTY_STATE: AppState = {
  version: STATE_VERSION,
  settings: DEFAULT_SETTINGS,
  attempts: [],
  drafts: {},
  essays: [],
  essayDrafts: {},
  speakingReviews: [],
  plan: null,
  planNotice: null,
  vocab: {},
  spelling: {},
  activeDays: [],
};

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isStr = (v: unknown): v is string => typeof v === "string";
const isStrs = (v: unknown): v is string[] => Array.isArray(v) && v.every(isStr);
const MODULE_IDS: ModuleId[] = ["reading", "listening", "writing", "speaking"];
const isModule = (v: unknown): v is ModuleId => MODULE_IDS.includes(v as ModuleId);
const list = <T>(v: unknown, ok: (x: Obj) => boolean): T[] =>
  Array.isArray(v) ? (v.filter((x) => isObj(x) && ok(x)) as T[]) : [];
const record = <T>(v: unknown, ok: (x: Obj) => boolean): Record<string, T> =>
  isObj(v) ? (Object.fromEntries(Object.entries(v).filter(([, x]) => isObj(x) && ok(x))) as Record<string, T>) : {};

const okMark = (m: unknown) =>
  isObj(m) && isStr(m.id) && isStr(m.ref) && isNum(m.start) && isNum(m.end) && (m.style === "highlight" || m.style === "underline");
const okMarks = (v: unknown) => Array.isArray(v) && v.every(okMark);
const okResult = (r: unknown) =>
  isObj(r) && isStr(r.questionId) && isStrs(r.given) && isStr(r.status) && isNum(r.marks) && isNum(r.maxMarks) && isStr(r.trap);

function okAttempt(a: Obj): boolean {
  return (
    isStr(a.id) && isModule(a.module) && isStr(a.type) && a.type in TYPE_LABELS && isStr(a.itemId) &&
    (a.basis === "marked" || a.basis === "self") && isNum(a.finishedAt) && isNum(a.seconds) &&
    isNum(a.score) && isNum(a.total) && a.score >= 0 && a.score <= a.total &&
    (a.results === undefined || (Array.isArray(a.results) && a.results.every(okResult))) &&
    (a.marks === undefined || okMarks(a.marks))
  );
}

function okTask(t: unknown): boolean {
  return (
    isObj(t) && isStr(t.id) && ["practice", "vocabulary", "mistakes", "full-set"].includes(t.kind as string) &&
    (t.type === null || (isStr(t.type) && t.type in TYPE_LABELS)) && (t.module === null || isModule(t.module)) &&
    isNum(t.minutes) && typeof t.done === "boolean" && typeof t.short === "boolean" && isStrs(t.movedFrom)
  );
}

function okPlan(p: unknown): p is StudyPlan {
  return (
    isObj(p) && isDay(p.createdOn) && isDay(p.examDate) && isNum(p.dailyMinutes) && isNum(p.nextId) &&
    Array.isArray(p.days) &&
    p.days.every(
      (d) => isObj(d) && isDay(d.date) && isNum(d.budget) && typeof d.light === "boolean" &&
        Array.isArray(d.tasks) && d.tasks.every(okTask) && Array.isArray(d.movedOut) &&
        d.movedOut.every((m) => isObj(m) && isStr(m.taskId) && isDay(m.to)),
    )
  );
}

function cleanSettings(v: unknown): Settings {
  if (!isObj(v)) return DEFAULT_SETTINGS;
  const m = isObj(v.modules) ? v.modules : {};
  const modules = Object.fromEntries(MODULE_IDS.map((id) => [id, m[id] !== false])) as Settings["modules"];
  return {
    timers: v.timers !== false,
    voiceURI: isStr(v.voiceURI) ? v.voiceURI : null,
    rate: isNum(v.rate) ? Math.min(1.5, Math.max(0.5, v.rate)) : DEFAULT_SETTINGS.rate,
    modules: MODULE_IDS.some((id) => modules[id]) ? modules : DEFAULT_SETTINGS.modules,
    passageSize: v.passageSize === "small" || v.passageSize === "large" ? v.passageSize : "normal",
    playOnce: v.playOnce === true,
  };
}

/** Keep every valid record and drop broken ones, so one bad entry never locks the app. */
export function cleanState(v: unknown): AppState {
  if (!isObj(v)) return EMPTY_STATE;
  return {
    version: STATE_VERSION,
    settings: cleanSettings(v.settings),
    attempts: list<Attempt>(v.attempts, okAttempt),
    drafts: record<Draft>(v.drafts, (d) => isObj(d.answers) && Object.values(d.answers).every(isStrs) && okMarks(d.marks) && isNum(d.seconds) && isNum(d.updatedAt)),
    essays: list<Essay>(v.essays, (e) => isStr(e.id) && isStr(e.taskId) && isStr(e.text) && isNum(e.words) && isNum(e.savedAt) && isNum(e.seconds) && isStrs(e.checklist)),
    essayDrafts: record(v.essayDrafts, (d) => isStr(d.text) && isNum(d.seconds) && isStrs(d.checklist)),
    speakingReviews: list<SpeakingReview>(v.speakingReviews, (r) => isStr(r.id) && isStr(r.itemId) && isNum(r.at) && isStrs(r.checked) && isStr(r.note)),
    plan: okPlan(v.plan) ? v.plan : null,
    planNotice: isObj(v.planNotice) && isNum(v.planNotice.moved) && isDay(v.planNotice.on) ? { moved: v.planNotice.moved, on: v.planNotice.on } : null,
    vocab: record<CardState>(v.vocab, (c) => [1, 2, 3, 4, 5].includes(c.box as number) && isDay(c.due) && isNum(c.seen) && isNum(c.known)),
    spelling: record(v.spelling, (s) => isNum(s.right) && isNum(s.wrong)),
    activeDays: Array.isArray(v.activeDays) ? [...new Set(v.activeDays.filter(isDay))].sort() : [],
  };
}

export function exportState(state: AppState, now: Date): string {
  return JSON.stringify({ app: STORAGE_KEY, exportedAt: now.toISOString(), state }, null, 2);
}

export type ImportResult = { ok: true; state: AppState } | { ok: false; error: string };

export function importState(text: string): ImportResult {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: "This file is not valid JSON. Choose a file you exported from this site." };
  }
  if (!isObj(data) || data.app !== STORAGE_KEY || !isObj(data.state)) {
    return { ok: false, error: "This file was not exported from IELTS Complete Platform." };
  }
  if (isNum(data.state.version) && data.state.version > STATE_VERSION) {
    return { ok: false, error: "This file comes from a newer version of the site." };
  }
  return { ok: true, state: cleanState(data.state) };
}
