import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Guide } from "@/components/Guide";
import { ItemList } from "@/components/ItemList";
import { PageHeader, Section } from "@/components/ui";
import { getScript, LISTENING_DRILLS, LISTENING_GUIDES } from "@/content/listening";
import { LISTENING_TYPES, TYPE_LABELS } from "@/lib/labels";
import type { ListeningType } from "@/lib/types";

type Props = { params: Promise<{ type: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => LISTENING_TYPES.map((type) => ({ type }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: TYPE_LABELS[(await params).type as ListeningType] };
}

export default async function TypePage({ params }: Props) {
  const type = (await params).type as ListeningType;
  if (!LISTENING_TYPES.includes(type)) notFound();
  return (
    <>
      <PageHeader title={TYPE_LABELS[type]} back={{ href: "/listening", label: "Listening" }} />
      <Guide guide={LISTENING_GUIDES[type]} title="How to solve this" open />
      <Section title="Drills" id="drills">
        <ItemList
          rows={LISTENING_DRILLS.filter((d) => d.type === type).map((d) => {
            const s = getScript(d.sourceId)!;
            return { id: d.id, href: `/listening/drill/${d.id}`, title: `${s.title}: ${d.title}`, note: `Section ${s.section}, ${d.questions.length} questions` };
          })}
        />
      </Section>
    </>
  );
}
