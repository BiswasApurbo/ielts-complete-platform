import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ListeningRunner } from "@/components/ListeningRunner";
import { PageHeader } from "@/components/ui";
import { getScript, LISTENING_DRILLS, SCRIPTS } from "@/content/listening";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => SCRIPTS.map((s) => ({ id: s.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getScript((await params).id)?.title ?? "Listening" };
}

export default async function ScriptPage({ params }: Props) {
  const script = getScript((await params).id);
  if (!script) notFound();
  const drills = script.segments.flatMap((g) => g.drillIds.map((id) => LISTENING_DRILLS.find((d) => d.id === id)!));
  return (
    <>
      <PageHeader title={script.title} back={{ href: "/listening", label: "Listening" }}>
        <p>Section {script.section}. {script.context}</p>
      </PageHeader>
      <ListeningRunner key={script.id} script={script} drills={drills} draftKey={`script-${script.id}`} minutes={12} next={{ href: "/listening", label: "Back to Listening" }} />
    </>
  );
}
