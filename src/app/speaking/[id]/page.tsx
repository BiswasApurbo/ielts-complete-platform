import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CueCardPractice, QuestionSet } from "@/components/Speaking";
import { PageHeader } from "@/components/ui";
import { getSpeakingItem, SPEAKING_ITEMS } from "@/content/speaking";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => SPEAKING_ITEMS.map((s) => ({ id: s.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getSpeakingItem((await params).id);
  return { title: s ? `Part ${s.part}: ${s.topic}` : "Speaking" };
}

export default async function SpeakingItemPage({ params }: Props) {
  const item = getSpeakingItem((await params).id);
  if (!item) notFound();
  return (
    <>
      <PageHeader title={`Part ${item.part}: ${item.topic}`} back={{ href: "/speaking", label: "Speaking" }} />
      {item.part === 2 ? <CueCardPractice key={item.id} card={item} /> : <QuestionSet key={item.id} set={item} />}
    </>
  );
}
