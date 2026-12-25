/** Shared data model. Content files, pure engines and UI all speak these types. */

export type ModuleId = "reading" | "listening" | "writing" | "speaking";

export type ReadingType =
  | "matching-headings"
  | "matching-information"
  | "matching-features"
  | "tfng"
  | "multiple-choice"
  | "sentence-completion"
  | "summary-completion"
  | "diagram-labelling"
  | "short-answer";

export type ListeningType = "l-gap-fill" | "l-multiple-choice" | "l-matching";

export type Task1Kind = "line" | "bar" | "pie" | "table" | "map" | "process";
export type Task2Kind = "opinion" | "discuss" | "advantages" | "problem-solution";
export type WritingType = `w1-${Task1Kind}` | `w2-${Task2Kind}`;
export type SpeakingType = "s-part1" | "s-part2" | "s-part3";

export type MarkedType = ReadingType | ListeningType;
export type SkillType = MarkedType | WritingType | SpeakingType;

export type TrapId =
  | "synonym-swap"
  | "false-vs-not-given"
  | "extreme-word"
  | "mentioned-not-answer"
  | "detail-vs-main-idea"
  | "word-limit"
  | "spelling"
  | "number-mix-up"
  | "changed-mind"
  | "singular-plural"
  | "reversed-meaning"
  | "wrong-person"
  | "grammar-fit";

export interface Option {
  key: string;
  text: string;
}

/** Where the answer is proved. `quote` must be an exact substring of the paragraph / script line named by `ref`. */
export interface Evidence {
  ref: string;
  quote: string;
}

export interface Question {
  /** Globally unique, e.g. "r1-tfng-1". */
  id: string;
  /** For completion questions the gap is written as "____". */
  prompt: string;
  /** Multiple choice only. */
  options?: Option[];
  /** Multiple choice only: how many letters to choose (default 1). One mark per letter. */
  choose?: number;
  /**
   * Text questions: every accepted form, the first is the model answer.
   * Letter questions: the correct key(s). TFNG: "TRUE" | "FALSE" | "NOT GIVEN".
   */
  answer: string[];
  evidence: Evidence;
  /** Plain-English reason, including why the tempting wrong answer is wrong. */
  explanation: string;
  /** The trap this question sets. */
  trap: TrapId;
}

/** Text-based diagram: boxes in order. `text` may hold gaps written [[1]], [[2]] (question order in the drill). */
export interface DiagramSpec {
  caption: string;
  layout: "flow" | "layers";
  parts: { label: string; text: string }[];
}

export interface Drill {
  id: string;
  module: "reading" | "listening";
  type: MarkedType;
  /** Passage id or listening script id. */
  sourceId: string;
  title: string;
  instructions: string;
  /** Shared list for matching questions, or a word bank for summary completion. */
  options?: Option[];
  /** Shared-list options may be used more than once. */
  reuse?: boolean;
  /** Word limit for typed answers. */
  maxWords?: number;
  /** "and/or a number" is allowed on top of maxWords. */
  allowNumber?: boolean;
  /** Summary / notes text with gaps written [[1]], [[2]]. Lines split by \n. */
  body?: string;
  diagram?: DiagramSpec;
  questions: Question[];
}

export interface Paragraph {
  label: string;
  text: string;
}

export interface Passage {
  id: string;
  title: string;
  subtitle: string;
  topic: string;
  paragraphs: Paragraph[];
}

export interface Speaker {
  id: string;
  name: string;
  voice: "female" | "male";
}

export interface ScriptLine {
  id: string;
  speaker: string;
  text: string;
}

/** One stretch of audio, followed by the drill(s) it feeds. */
export interface ScriptSegment {
  id: string;
  /** Read by the narrator before the segment. */
  announce: string;
  drillIds: string[];
  lines: ScriptLine[];
}

export interface ListeningScript {
  id: string;
  section: 1 | 2 | 3 | 4;
  title: string;
  context: string;
  speakers: Speaker[];
  segments: ScriptSegment[];
}

/* ---------- Writing ---------- */

export interface SeriesFigure {
  kind: "line" | "bar";
  title: string;
  xLabel: string;
  yLabel: string;
  unit: string;
  categories: string[];
  series: { name: string; values: number[] }[];
}
export interface PieFigure {
  kind: "pie";
  title: string;
  unit: "%";
  pies: { title: string; slices: { name: string; value: number }[] }[];
}
export interface TableFigure {
  kind: "table";
  title: string;
  columns: string[];
  rows: { label: string; cells: (string | number)[] }[];
}
export interface MapFeature {
  id: string;
  kind: "building" | "road" | "water" | "green" | "path" | "parking" | "sand" | "open";
  label: string;
  /** Percent of the map frame (0-100). */
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface MapFigure {
  kind: "map";
  title: string;
  maps: { title: string; features: MapFeature[] }[];
}
export interface ProcessFigure {
  kind: "process";
  title: string;
  cyclic: boolean;
  steps: { title: string; detail: string }[];
}
export type Figure =
  | SeriesFigure
  | PieFigure
  | TableFigure
  | MapFigure
  | ProcessFigure;

export interface WritingNotes {
  brainstorm: string[];
  vocabulary: { term: string; meaning: string }[];
  structure: string[];
}

export interface WritingTask {
  id: string;
  task: 1 | 2;
  kind: Task1Kind | Task2Kind;
  title: string;
  /** Full question text shown to the student. */
  prompt: string;
  figure?: Figure;
  minWords: 150 | 250;
  minutes: 20 | 40;
  /** Paragraphs of the sample answer. */
  sample: string[];
  /** Task 1: numbers in the sample worked out from the figure rather than read straight off it. */
  derived?: { value: string; how: string }[];
  notes: WritingNotes;
}

/* ---------- Speaking ---------- */

export interface SpeakingQuestion {
  id: string;
  question: string;
  sample: string;
  /** One plain tip on how to build this answer. */
  tip: string;
}

export interface SpeakingSet {
  id: string;
  part: 1 | 3;
  topic: string;
  /** Always a clearly fictional demo speaker, e.g. "Demo speaker: Rafi (made-up person)". */
  persona: string;
  questions: SpeakingQuestion[];
}

export interface CueCard {
  id: string;
  part: 2;
  topic: string;
  persona: string;
  task: string;
  bullets: string[];
  sample: string[];
  usefulPhrases: string[];
  followUps: string[];
}

/* ---------- Vocabulary ---------- */

export interface VocabWord {
  id: string;
  term: string;
  pos: "noun" | "verb" | "adjective" | "adverb" | "phrase";
  meaning: string;
  bangla: string;
  example: string;
}
export interface VocabTopic {
  id: string;
  title: string;
  words: VocabWord[];
}

/* ---------- Saved progress ---------- */

export interface TextMark {
  id: string;
  ref: string;
  start: number;
  end: number;
  style: "highlight" | "underline";
}

export type MarkStatus =
  | "correct"
  | "wrong"
  | "blank"
  | "near-spelling"
  | "near-plural"
  | "over-limit";

export interface QuestionResult {
  questionId: string;
  given: string[];
  status: MarkStatus;
  marks: number;
  maxMarks: number;
  trap: TrapId;
}

export interface Attempt {
  id: string;
  module: ModuleId;
  type: SkillType;
  /** Drill, writing task or speaking item id. */
  itemId: string;
  /** "marked" = answer key; "self" = the student's own checklist. */
  basis: "marked" | "self";
  finishedAt: number;
  seconds: number;
  score: number;
  total: number;
  results?: QuestionResult[];
  marks?: TextMark[];
  /** True when the student read the transcript instead of listening. */
  withoutAudio?: boolean;
}
