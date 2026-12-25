import type { ReadingType } from "@/lib/types";

export interface ReadingGuide {
  what: string;
  steps: string[];
  watchOut: string;
  tip: string;
}

export const READING_GUIDES: Record<ReadingType, ReadingGuide> = {
  "matching-headings": {
    what: "You get a list of short headings. You choose the one that gives the main idea of each paragraph.",
    steps: [
      "Read the list of headings first. Underline the key word in each one.",
      "Read one paragraph. Look hard at the first two sentences and the last one.",
      "Say the main idea in your own words, in about five words.",
      "Find the heading that says the same thing. Cross it out.",
      "If two headings look right, leave the paragraph and come back later.",
    ],
    watchOut: "A heading can use a word from the paragraph and still be wrong. It may match one small detail only.",
    tip: "Ask yourself: does this heading cover most of the paragraph, or just one sentence?",
  },
  "matching-information": {
    what: "You get short descriptions, such as an example or a reason. You find the paragraph that contains each one.",
    steps: [
      "Read all the descriptions. Notice the type: a reason, an example, a warning, a number.",
      "Think of other words the text may use for the same idea.",
      "Read quickly through the paragraphs and look for the idea.",
      "Find the exact sentence before you choose the letter.",
      "Check if letters can be used more than once.",
    ],
    watchOut: "The answers do not come in the same order as the text. Two paragraphs may share a topic, but only one gives the exact information.",
    tip: "Do this task after the others. By then you know where things are in the passage.",
  },
  "matching-features": {
    what: "You match ideas or facts to people, places or groups from a list.",
    steps: [
      "Find every name in the passage and mark it.",
      "Read what each person says, thinks or does.",
      "Read a statement and think of its simple meaning.",
      "Go back to the names and find who said that idea.",
      "Check words like he and she, so you know which person the text means.",
    ],
    watchOut: "Two people may talk about the same topic. Check that the idea belongs to the right person.",
    tip: "Some people appear in more than one paragraph. Look for the name again before you decide.",
  },
  tfng: {
    what: "You decide if a statement agrees with the text (True), goes against it (False), or is not answered by it (Not Given).",
    steps: [
      "Read the statement and mark its key words.",
      "Find the part of the text on the same subject. The answers follow the text order.",
      "Compare the meaning slowly, word by word.",
      "Same meaning: choose True. Opposite meaning: choose False.",
      "If the text does not tell you, choose Not Given.",
    ],
    watchOut: "Do not use what you already know about the world. Use only the text.",
    tip: "For False, you must be able to point to the words that prove it wrong. If you cannot, think about Not Given.",
  },
  "multiple-choice": {
    what: "You answer a question or finish a sentence by choosing one letter. Sometimes you must choose two.",
    steps: [
      "Read the question first, not the options. Check how many letters you need.",
      "Find the right part of the text and read it carefully.",
      "Think of your own answer before you look at the options.",
      "Choose the option with the same meaning as the text.",
      "Check why each other option is wrong.",
    ],
    watchOut: "Wrong options often use real words or numbers from the text. They change what the words mean.",
    tip: "Be careful with strong words such as all, never and only. The text must be just as strong.",
  },
  "sentence-completion": {
    what: "You finish sentences with words taken from the passage.",
    steps: [
      "Read the word limit and remember it.",
      "Look at the gap. Do you need a noun, a verb or an adjective?",
      "Use the key words in the sentence to find the right place in the text.",
      "Copy the words exactly as they are in the text.",
      "Read the full sentence again and check the grammar.",
    ],
    watchOut: "One word too many makes the answer wrong, even if the idea is right.",
    tip: "The sentence uses different words from the text. Look for the same meaning, then copy the missing word.",
  },
  "summary-completion": {
    what: "You fill the gaps in a short summary. You use words from the passage or words from a list.",
    steps: [
      "Read the whole summary first to get the general idea.",
      "Find the part of the passage it talks about.",
      "Decide what kind of word each gap needs.",
      "Find the word in the text, or choose the word in the list with the same meaning.",
      "Read the finished summary again. It must make sense.",
    ],
    watchOut: "With a word list, more than one word may fit the grammar. Only one has the right meaning.",
    tip: "If one gap is hard, do the next one. The gaps often follow the order of the text.",
  },
  "diagram-labelling": {
    what: "You complete the labels on a diagram. It shows a process or the parts of something.",
    steps: [
      "Look at the title of the diagram. What does it show?",
      "Read the labels that are already there. They show you the place in the text.",
      "Find the paragraph that describes the thing. It is often just one paragraph.",
      "Follow the steps or parts one by one, and find each missing word.",
      "Check the word limit and copy the spelling.",
    ],
    watchOut: "Do not mix up a cause and a result, or two parts that are next to each other.",
    tip: "Words such as first, then, above and below help you to match the text to the picture.",
  },
  "short-answer": {
    what: "You answer questions with a few words or a number from the passage.",
    steps: [
      "Look at the question word. Who needs a person, when needs a time, how many needs a number.",
      "Check the word limit.",
      "Use names, dates and key words to find the right sentence.",
      "Copy only the words you need. Do not write a full sentence.",
      "Check the spelling, and check if the word has an -s at the end.",
    ],
    watchOut: "The text may have two numbers or two names close together. Make sure yours answers the question.",
    tip: "The questions usually follow the order of the text. The next answer is often a little further down.",
  },
};
