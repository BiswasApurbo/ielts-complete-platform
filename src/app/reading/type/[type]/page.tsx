import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Guide } from "@/components/Guide";
import { ItemList } from "@/components/ItemList";
import { PageHeader, Section } from "@/components/ui";
import { getPassage, READING_DRILLS, READING_GUIDES } from "@/content/reading";
import { READING_TYPES, TYPE_LABELS } from "@/lib/labels";
import type { ReadingType } from "@/lib/types";

type Props = { params: Promise<{ type: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => READING_TYPES.map((type) => ({ type }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: TYPE_LABELS[(await params).type as ReadingType] };
}

export default async function TypePage({ params }: Props) {
  const type = (await params).type as ReadingType;
  if (!READING_TYPES.includes(type)) notFound();
  const drills = READING_DRILLS.filter((d) => d.type === type);
  return (
    <>
      <PageHeader title={TYPE_LABELS[type]} back={{ href: "/reading", label: "Reading" }} />
      <Guide guide={READING_GUIDES[type]} title="How to solve this" open />
      <Section title="Drills" id="drills">
        <ItemList rows={drills.map((d) => ({ id: d.id, href: `/reading/drill/${d.id}`, title: getPassage(d.sourceId)!.title, note: `${d.questions.length} questions` }))} />
      </Section>
    </>
  );
}
