import type { Metadata } from "next";
import { ItemList } from "@/components/ItemList";
import { PageHeader, Section } from "@/components/ui";
import { WRITING_TASKS } from "@/content/writing";
import { TYPE_LABELS } from "@/lib/labels";
import type { SkillType, WritingTask } from "@/lib/types";

export const metadata: Metadata = { title: "Writing" };

const rows = (list: WritingTask[]) =>
  list.map((t) => ({ id: t.id, href: `/writing/${t.id}`, title: t.title, note: TYPE_LABELS[`w${t.task}-${t.kind}` as SkillType].replace(/^Task \d: /, "").replace(/^./, (c) => c.toUpperCase()) }));

export default function WritingPage() {
  return (
    <>
      <PageHeader title="Writing">
        <p>Write first, check yourself, then compare with a sample in plain words. Scores here are your own checklist ticks, because a website cannot fairly grade an essay.</p>
      </PageHeader>
      <div className="grid gap-x-12 lg:grid-cols-2">
        <Section title="Task 1: describe a figure" id="task1"><ItemList rows={rows(WRITING_TASKS.filter((t) => t.task === 1))} /></Section>
        <div>
          <Section title="Task 2: write an essay" id="task2"><ItemList rows={rows(WRITING_TASKS.filter((t) => t.task === 2))} /></Section>
          <Section title="Your essays" id="mine"><ItemList scores={false} rows={[{ id: "history", href: "/writing/history", title: "Saved essays", note: "Every version you saved" }]} /></Section>
        </div>
      </div>
    </>
  );
}
