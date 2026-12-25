import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DrillRunner } from "@/components/DrillRunner";
import { PageHeader } from "@/components/ui";
import { getPassage, PASSAGES, READING_DRILLS } from "@/content/reading";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => PASSAGES.map((p) => ({ id: p.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Full set: ${getPassage((await params).id)?.title ?? "Reading"}` };
}

export default async function PassagePage({ params }: Props) {
  const passage = getPassage((await params).id);
  if (!passage) notFound();
  const drills = READING_DRILLS.filter((d) => d.sourceId === passage.id);
  const count = drills.reduce((n, d) => n + d.questions.length, 0);
  return (
    <>
      <PageHeader title="Full reading set" back={{ href: "/reading", label: "Reading" }}>
        <p>All {count} questions on one passage. An exam passage has 13 or 14 questions in about 20 minutes, so this set is longer than one exam part.</p>
      </PageHeader>
      <DrillRunner
        key={passage.id}
        drills={drills}
        blocks={passage.paragraphs.map((p) => ({ ref: p.label, label: p.label, text: p.text }))}
        sourceTitle={passage.title}
        sourceSubtitle={passage.subtitle}
        draftKey={`set-${passage.id}`}
        minutes={35}
        fullSet
        next={{ href: "/reading", label: "Back to Reading" }}
      />
    </>
  );
}
