import type { VocabTopic, VocabWord } from "@/lib/types";

type Row = [slug: string, term: string, pos: VocabWord["pos"], meaning: string, bangla: string, example: string];

/** Builds a topic from short rows. Word ids are "<prefix>-<slug>". */
export function topic(id: string, title: string, prefix: string, rows: Row[]): VocabTopic {
  return {
    id,
    title,
    words: rows.map(([slug, term, pos, meaning, bangla, example]) => ({
      id: `${prefix}-${slug}`,
      term,
      pos,
      meaning,
      bangla,
      example,
    })),
  };
}
