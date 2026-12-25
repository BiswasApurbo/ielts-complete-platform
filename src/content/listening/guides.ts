import type { ListeningType } from "@/lib/types";

export interface ListeningGuide {
  what: string;
  steps: string[];
  watchOut: string;
  tip: string;
}

export const LISTENING_GUIDES: Record<ListeningType, ListeningGuide> = {
  "l-gap-fill": {
    what: "You see a form or notes with empty spaces. You listen and write the missing word or number.",
    steps: [
      "Read the word limit first. It tells you how much you can write.",
      "Look at each gap and guess: is it a name, a number, a thing or an action?",
      "Listen for the words around the gap. The answer comes close to them.",
      "Write the word you hear. Do not change it.",
      "At the end, check the spelling and check if you need an -s.",
    ],
    watchOut: "The speaker may say one thing and then correct it. Wait for words like \"sorry\", \"actually\" or \"but\". The second one is usually right.",
    tip: "The answers come in the same order as the gaps. If you miss one, leave it and go to the next gap.",
  },
  "l-multiple-choice": {
    what: "You read a question with some choices. You listen and choose the right letter.",
    steps: [
      "Read the question and mark the most important word in it.",
      "Read the choices and see how they are different.",
      "Listen for the meaning. The speaker will often use other words.",
      "Cross out a choice when the speaker says no to it.",
      "Choose your answer, then move to the next question at once.",
    ],
    watchOut: "You will often hear words from all the choices. Hearing a word does not make it the answer. Ask: does it answer this question?",
    tip: "If the question says choose TWO, you need two letters. Each right letter gives you one mark.",
  },
  "l-matching": {
    what: "You have a list of people, places or things, and a box of letters. You listen and give each one the right letter.",
    steps: [
      "Read the instructions. See what you must match.",
      "Read the letters in the box and say each one in your own easy words.",
      "Listen for the name of each thing. The names come in order.",
      "Write the letter as soon as you are sure.",
      "Remember that some letters are extra and you will not use them.",
    ],
    watchOut: "Plans change. A place or a person may be the first idea, and then the speaker chooses another. Wait until the speaker finishes.",
    tip: "The box uses different words from the speaker. \"Nobody can go inside\" may be \"It is closed\" in the box.",
  },
};
