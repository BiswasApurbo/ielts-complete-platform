import type { ModuleId, SkillType, TrapId } from "./types";

export const MODULES: { id: ModuleId; label: string; href: string }[] = [
  { id: "reading", label: "Reading", href: "/reading" },
  { id: "listening", label: "Listening", href: "/listening" },
  { id: "writing", label: "Writing", href: "/writing" },
  { id: "speaking", label: "Speaking", href: "/speaking" },
];

export const TYPE_LABELS: Record<SkillType, string> = {
  "matching-headings": "Matching headings",
  "matching-information": "Matching information",
  "matching-features": "Matching features",
  tfng: "True / False / Not Given",
  "multiple-choice": "Multiple choice",
  "sentence-completion": "Sentence completion",
  "summary-completion": "Summary completion",
  "diagram-labelling": "Diagram labelling",
  "short-answer": "Short answers",
  "l-gap-fill": "Listening gap-fill",
  "l-multiple-choice": "Listening multiple choice",
  "l-matching": "Listening matching",
  "w1-line": "Task 1: line graph",
  "w1-bar": "Task 1: bar chart",
  "w1-pie": "Task 1: pie chart",
  "w1-table": "Task 1: table",
  "w1-map": "Task 1: map",
  "w1-process": "Task 1: process",
  "w2-opinion": "Task 2: opinion",
  "w2-discuss": "Task 2: discuss both views",
  "w2-advantages": "Task 2: advantages and disadvantages",
  "w2-problem-solution": "Task 2: problem and solution",
  "s-part1": "Speaking Part 1",
  "s-part2": "Speaking Part 2",
  "s-part3": "Speaking Part 3",
};

export const READING_TYPES = [
  "matching-headings",
  "matching-information",
  "matching-features",
  "tfng",
  "multiple-choice",
  "sentence-completion",
  "summary-completion",
  "diagram-labelling",
  "short-answer",
] as const;

export const LISTENING_TYPES = [
  "l-gap-fill",
  "l-multiple-choice",
  "l-matching",
] as const;

export const MARKED_TYPES = [...READING_TYPES, ...LISTENING_TYPES] as const;

export const ALL_TYPES = Object.keys(TYPE_LABELS) as SkillType[];

export function moduleOf(type: SkillType): ModuleId {
  if (type.startsWith("l-")) return "listening";
  if (type.startsWith("w1-") || type.startsWith("w2-")) return "writing";
  if (type.startsWith("s-")) return "speaking";
  return "reading";
}

export const TRAPS: Record<TrapId, { label: string; note: string }> = {
  "synonym-swap": {
    label: "Different words, same meaning",
    note: "The question uses other words for the same idea. Look for the meaning, not the matching word.",
  },
  "false-vs-not-given": {
    label: "False or Not Given",
    note: "False means the text says the opposite. Not Given means the text never answers it. Ask: which words prove it wrong? If you cannot point to them, choose Not Given.",
  },
  "extreme-word": {
    label: "Too-strong words",
    note: "Words such as all, only, never and always change the meaning. Check that the text is just as strong.",
  },
  "mentioned-not-answer": {
    label: "Mentioned, but not the answer",
    note: "A wrong option often uses a word you really saw or heard. Check that it answers this exact question.",
  },
  "detail-vs-main-idea": {
    label: "Small detail or main idea",
    note: "One sentence is not the whole paragraph. Ask what most of the paragraph is about.",
  },
  "word-limit": {
    label: "Word limit",
    note: "Count your words before you move on. One extra word loses the mark, even when the idea is right.",
  },
  spelling: {
    label: "Spelling",
    note: "The exam does not accept wrong spelling. Copy reading answers letter by letter and practise common listening words.",
  },
  "number-mix-up": {
    label: "Wrong number",
    note: "The text often gives two or three numbers close together. Check what each number counts.",
  },
  "changed-mind": {
    label: "Speaker changes their mind",
    note: "Wait after words such as actually, sorry, but or on second thoughts. The second idea is usually the answer.",
  },
  "singular-plural": {
    label: "Singular or plural",
    note: "Read the words around the gap. They often tell you if you need an -s.",
  },
  "reversed-meaning": {
    label: "Meaning turned around",
    note: "The words match but the direction is reversed, for example cause and effect, or more and less.",
  },
  "wrong-person": {
    label: "Right idea, wrong person",
    note: "Match the idea to who said it. Mark every name in the text first, then check each claim.",
  },
  "grammar-fit": {
    label: "Grammar of the gap",
    note: "Decide before you look: is the gap a noun, verb or adjective? The answer must fit the sentence.",
  },
};
