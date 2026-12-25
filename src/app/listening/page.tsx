import type { Metadata } from "next";
import Link from "next/link";
import { ItemList } from "@/components/ItemList";
import { PageHeader, Section } from "@/components/ui";
import { LISTENING_DRILLS, SCRIPTS } from "@/content/listening";
import { LISTENING_TYPES, TYPE_LABELS } from "@/lib/labels";

export const metadata: Metadata = { title: "Listening" };

const SECTIONS = {
  1: "Section 1: everyday conversation",
  2: "Section 2: one speaker, everyday topic",
  3: "Section 3: study discussion",
  4: "Section 4: lecture",
} as const;

export default function ListeningPage() {
  return (
    <>
      <PageHeader title="Listening">
        <p>
          Your browser reads each script aloud. A computer voice is clearer and flatter than real exam recordings, which use actors with different accents. Use these drills for question skills, and listen to real speech as well.
        </p>
      </PageHeader>
      <div className="grid gap-x-12 lg:grid-cols-2">
        <Section title="Full recordings" id="scripts">
          <ul className="border-t border-line">
            {SCRIPTS.toSorted((a, b) => a.section - b.section).map((s) => (
              <li key={s.id} className="border-b border-line">
                <Link href={`/listening/script/${s.id}`} className="group block px-2 py-3 hover:bg-panel">
                  <span className="block text-sm text-dust">{SECTIONS[s.section]}</span>
                  <span className="block font-semibold group-hover:text-yellow">{s.title}</span>
                  <span className="block text-sm text-dust">10 marks, {s.segments.length} parts</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
        <div>
          <Section title="By question type" id="types">
            <ItemList
              scores={false}
              rows={LISTENING_TYPES.map((t) => ({ id: t, href: `/listening/type/${t}`, title: TYPE_LABELS[t], note: `Guide and ${LISTENING_DRILLS.filter((d) => d.type === t).length} drills` }))}
            />
          </Section>
          <Section title="Spelling" id="spelling">
            <ItemList scores={false} rows={[{ id: "spelling", href: "/listening/spelling", title: "Spelling practice", note: "Hear a word, type it, and fix the ones you miss" }]} />
          </Section>
        </div>
      </div>
    </>
  );
}
