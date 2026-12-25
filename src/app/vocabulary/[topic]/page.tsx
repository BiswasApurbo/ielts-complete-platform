import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { WordList } from "@/components/Vocabulary";
import { VOCAB_TOPICS } from "@/content/vocabulary";

type Props = { params: Promise<{ topic: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => VOCAB_TOPICS.map((t) => ({ topic: t.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = (await params).topic;
  return { title: `Vocabulary: ${VOCAB_TOPICS.find((t) => t.id === id)?.title ?? ""}` };
}

export default async function TopicPage({ params }: Props) {
  const id = (await params).topic;
  const topic = VOCAB_TOPICS.find((t) => t.id === id);
  if (!topic) notFound();
  return (
    <>
      <PageHeader title={topic.title} back={{ href: "/vocabulary", label: "Vocabulary" }} />
      <Link href={`/vocabulary/review?topic=${topic.id}`} className="btn btn-primary mb-6">Review this topic</Link>
      <WordList words={topic.words} />
    </>
  );
}
