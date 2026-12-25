import type { CueCard, SpeakingSet } from "@/lib/types";
import { PART1_SETS } from "./part1";
import { CUE_CARDS } from "./part2";
import { PART3_SETS } from "./part3";

export { PART1_SETS, CUE_CARDS, PART3_SETS };

export type SpeakingItem = SpeakingSet | CueCard;

export const SPEAKING_ITEMS: SpeakingItem[] = [...PART1_SETS, ...CUE_CARDS, ...PART3_SETS];

export function getSpeakingItem(id: string): SpeakingItem | undefined {
  return SPEAKING_ITEMS.find((item) => item.id === id);
}

/** Self-review after a recording. The student ticks these; nothing is scored by a machine. */
export const FLUENCY_CHECKLIST: { id: string; label: string; help: string }[] = [
  {
    id: "kept-talking",
    label: "I kept talking without long stops",
    help: "Short pauses to think are fine. Listen for silences longer than about three seconds.",
  },
  {
    id: "answered-question",
    label: "I answered the question that was asked",
    help: "Your first sentence should give a direct answer. In Part 2, check that you covered every line on the card.",
  },
  {
    id: "gave-reason",
    label: "I gave a reason or an example",
    help: "Listen for because, so or for example after your main point.",
  },
  {
    id: "linked-ideas",
    label: "I linked my ideas",
    help: "Use simple links such as then, but, also, after that and on the other hand.",
  },
  {
    id: "few-fillers",
    label: "I used few fillers",
    help: "Count how often you say um, er, like or you know. One or two in an answer is natural.",
  },
  {
    id: "self-corrected",
    label: "I corrected mistakes without starting again",
    help: "Fix the word quickly and go on. Do not go back to the start of the sentence.",
  },
  {
    id: "varied-tenses",
    label: "I used more than one tense",
    help: "Try to use the past for a story, the present for habits, and would or will for ideas and plans.",
  },
  {
    id: "clear-pace",
    label: "I spoke clearly and at a steady speed",
    help: "Every word should be easy to hear. If you rushed, record again and stop briefly after each idea.",
  },
];
