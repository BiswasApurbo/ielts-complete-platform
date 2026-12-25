/** Automatic hints for the writing self-check. They help the student look; they do not grade. */
export function countWords(text: string): number {
  return (text.match(/[\p{L}\p{N}]+(?:['\u2019.,-][\p{L}\p{N}]+)*%?/gu) ?? []).length;
}

export function paragraphs(text: string): string[] {
  return text.split(/\n+/).map((p) => p.trim()).filter(Boolean);
}

const tokens = (t: string) =>
  t.toLowerCase().replace(/\u2019/g, "'").replace(/[^\p{L}\p{N}'\s]/gu, " ").split(/\s+/).filter(Boolean);

/** Longest run of words that two texts share, as text. */
export function longestSharedRun(a: string, b: string): { length: number; text: string } {
  const x = tokens(a);
  const y = tokens(b);
  let best = 0;
  let end = 0;
  let prev = new Array<number>(y.length + 1).fill(0);
  for (let i = 1; i <= x.length; i++) {
    const row = new Array<number>(y.length + 1).fill(0);
    for (let j = 1; j <= y.length; j++) {
      if (x[i - 1] === y[j - 1]) {
        row[j] = prev[j - 1] + 1;
        if (row[j] > best) {
          best = row[j];
          end = i;
        }
      }
    }
    prev = row;
  }
  return { length: best, text: x.slice(end - best, end).join(" ") };
}

/** From this many copied words in a row, the introduction is not a paraphrase. */
export const COPY_RUN = 5;

const ANNOUNCING = /\b(this|the|my) (essay|report|paper) (will|is going to|aims? to|discuss|describe|looks?)|\bin this (essay|report)\b|\bi (will|am going to|shall) (discuss|describe|write|talk)/i;

export function announcesItself(text: string): boolean {
  return ANNOUNCING.test(text);
}

export interface EssayHints {
  words: number;
  enoughWords: boolean;
  paragraphCount: number;
  goodParagraphs: boolean;
  copied: { length: number; text: string } | null;
  announces: boolean;
  hasOverview: boolean;
}

export function essayHints(text: string, prompt: string, task: 1 | 2): EssayHints {
  const ps = paragraphs(text);
  const words = countWords(text);
  const run = longestSharedRun(ps[0] ?? "", prompt);
  return {
    words,
    enoughWords: words >= (task === 1 ? 150 : 250),
    paragraphCount: ps.length,
    goodParagraphs: ps.length >= (task === 1 ? 3 : 4) && ps.length <= 6,
    copied: run.length >= COPY_RUN ? run : null,
    announces: announcesItself(text),
    hasOverview: /\b(overall|in general|in summary|to summarise|to summarize|it is clear that|it can be seen that|generally)\b/i.test(text),
  };
}

export interface CheckItem {
  id: string;
  label: string;
  help: string;
}

export function checklistFor(task: 1 | 2): CheckItem[] {
  const list: (CheckItem | null)[] = [
    { id: "paraphrase", label: "My introduction says the question in my own words", help: "Change the words and the sentence shape. Do not copy a phrase of five words or more." },
    task === 1
      ? { id: "overview", label: "I wrote an overview of the main features", help: "One short paragraph with the biggest trends or differences, without exact numbers." }
      : null,
    task === 2
      ? { id: "position", label: "My position is clear from start to end", help: "A reader should know what you think after the introduction, and the conclusion should agree with it." }
      : { id: "position", label: "I only reported the figure, with no opinion or guessed reasons", help: "Task 1 has no personal position. Say what the figure shows, not why it happened." },
    { id: "paragraphs", label: "Each paragraph has one job", help: task === 1 ? "Introduction, overview, then details grouped in two paragraphs." : "Introduction, two or three body paragraphs with one main idea each, conclusion." },
    { id: "support", label: task === 1 ? "I chose key numbers and compared them" : "Each main idea has a reason or an example", help: task === 1 ? "Do not list every number. Pick the highest, lowest, biggest change and clear differences." : "After each idea, ask: why? For example? Then write the answer." },
    { id: "words", label: `I wrote at least ${task === 1 ? 150 : 250} words`, help: "Shorter answers lose marks. Much longer answers leave less time to check." },
    { id: "check", label: "I checked spelling, verb forms and articles", help: "Read once only for mistakes. Look at verb endings, plural -s, and a / an / the." },
  ];
  return list.filter((x) => x !== null);
}
