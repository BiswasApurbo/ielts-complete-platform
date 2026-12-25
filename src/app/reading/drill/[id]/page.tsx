import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DrillRunner } from "@/components/DrillRunner";
import { Guide } from "@/components/Guide";
import { PastAttempts } from "@/components/PastAttempts";
import { PageHeader } from "@/components/ui";
import { getPassage, getReadingDrill, READING_DRILLS, READING_GUIDES } from "@/content/reading";
import { TYPE_LABELS } from "@/lib/labels";
import type { ReadingType } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => READING_DRILLS.map((d) => ({ id: d.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = getReadingDrill((await params).id);
  return { title: d ? `${TYPE_LABELS[d.type]}: ${getPassage(d.sourceId)!.title}` : "Reading" };
}

export default async function DrillPage({ params }: Props) {
  const drill = getReadingDrill((await params).id);
  if (!drill) notFound();
  const passage = getPassage(drill.sourceId)!;
  const same = READING_DRILLS.filter((d) => d.type === drill.type);
  const next = same[(same.indexOf(drill) + 1) % same.length];
  return (
    <>
      <PageHeader title={TYPE_LABELS[drill.type]} back={{ href: `/reading/type/${drill.type}`, label: `All ${TYPE_LABELS[drill.type]} drills` }} />
      <Guide guide={READING_GUIDES[drill.type as ReadingType]} title="How to solve this" />
      <DrillRunner
        key={drill.id}
        drills={[drill]}
        blocks={passage.paragraphs.map((p) => ({ ref: p.label, label: p.label, text: p.text }))}
        sourceTitle={passage.title}
        sourceSubtitle={passage.subtitle}
        draftKey={drill.id}
        minutes={10}
        next={next === drill ? null : { href: `/reading/drill/${next.id}`, label: "Next drill of this type" }}
      />
      <PastAttempts drillId={drill.id} href={`/reading/drill/${drill.id}`} />
    </>
  );
}
