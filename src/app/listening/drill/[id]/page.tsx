import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Guide } from "@/components/Guide";
import { ListeningRunner } from "@/components/ListeningRunner";
import { PastAttempts } from "@/components/PastAttempts";
import { PageHeader } from "@/components/ui";
import { getListeningDrill, getScript, LISTENING_DRILLS, LISTENING_GUIDES } from "@/content/listening";
import { TYPE_LABELS } from "@/lib/labels";
import type { ListeningType } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => LISTENING_DRILLS.map((d) => ({ id: d.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = getListeningDrill((await params).id);
  return { title: d ? `${TYPE_LABELS[d.type]}: ${d.title}` : "Listening" };
}

export default async function DrillPage({ params }: Props) {
  const drill = getListeningDrill((await params).id);
  if (!drill) notFound();
  const script = getScript(drill.sourceId)!;
  const same = LISTENING_DRILLS.filter((d) => d.type === drill.type);
  const next = same[(same.indexOf(drill) + 1) % same.length];
  return (
    <>
      <PageHeader title={script.title} back={{ href: `/listening/type/${drill.type}`, label: `All ${TYPE_LABELS[drill.type]} drills` }}>
        <p>{script.context}</p>
      </PageHeader>
      <Guide guide={LISTENING_GUIDES[drill.type as ListeningType]} title="How to solve this" />
      <ListeningRunner key={drill.id} script={script} drills={[drill]} draftKey={drill.id} minutes={8} next={{ href: `/listening/drill/${next.id}`, label: "Next drill of this type" }} />
      <PastAttempts drillId={drill.id} href={`/listening/drill/${drill.id}`} />
    </>
  );
}
