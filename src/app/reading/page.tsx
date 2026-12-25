import type { Metadata } from "next";
import Link from "next/link";
import { ItemList } from "@/components/ItemList";
import { PageHeader, Section } from "@/components/ui";
import { PASSAGES, READING_DRILLS } from "@/content/reading";
import { READING_TYPES, TYPE_LABELS } from "@/lib/labels";

export const metadata: Metadata = { title: "Reading" };

export default function ReadingPage() {
  return (
    <>
      <PageHeader title="Reading">
        <p>Practise one question type, or sit a whole passage with all its questions. Every passage was written for this site.</p>
      </PageHeader>
      <div className="grid gap-x-12 lg:grid-cols-2">
        <Section title="By question type" id="types">
          <ItemList
            scores={false}
            rows={READING_TYPES.map((t) => {
              const n = READING_DRILLS.filter((d) => d.type === t).length;
              return { id: t, href: `/reading/type/${t}`, title: TYPE_LABELS[t], note: `Guide and ${n} drills` };
            })}
          />
        </Section>
        <Section title="By passage" id="passages">
          <ul className="border-t border-line">
            {PASSAGES.map((p) => {
              const drills = READING_DRILLS.filter((d) => d.sourceId === p.id);
              return (
                <li key={p.id} className="border-b border-line px-2 py-4">
                  <h3 className="text-lg font-bold">{p.title}</h3>
                  <p className="text-dust">{p.topic}. {drills.reduce((n, d) => n + d.questions.length, 0)} questions.</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1">
                    <Link href={`/reading/passage/${p.id}`} className="btn btn-small min-h-11">Full set</Link>
                    {drills.map((d) => <Link key={d.id} href={`/reading/drill/${d.id}`} className="link inline-flex min-h-9 items-center text-sm">{TYPE_LABELS[d.type]}</Link>)}
                  </div>
                </li>
              );
            })}
          </ul>
        </Section>
      </div>
    </>
  );
}
