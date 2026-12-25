import type { Metadata } from "next";
import { VocabHome } from "@/components/Vocabulary";
import { PageHeader } from "@/components/ui";
import { VOCAB_TOPICS } from "@/content/vocabulary";

export const metadata: Metadata = { title: "Vocabulary" };

export default function VocabularyPage() {
  const total = VOCAB_TOPICS.reduce((n, t) => n + t.words.length, 0);
  return (
    <>
      <PageHeader title="Vocabulary"><p>{total} useful words in {VOCAB_TOPICS.length} topics, with plain meanings and Bangla.</p></PageHeader>
      <VocabHome topics={VOCAB_TOPICS.map((t) => ({ id: t.id, title: t.title, ids: t.words.map((w) => w.id) }))} />
    </>
  );
}
