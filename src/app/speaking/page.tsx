import type { Metadata } from "next";
import { ItemList } from "@/components/ItemList";
import { PageHeader, Section } from "@/components/ui";
import { CUE_CARDS, PART1_SETS, PART3_SETS } from "@/content/speaking";

export const metadata: Metadata = { title: "Speaking" };

export default function SpeakingPage() {
  const row = (note: (s: { id: string; topic: string }) => string) => (s: { id: string; topic: string }) => ({ id: s.id, href: `/speaking/${s.id}`, title: s.topic, note: note(s) });
  return (
    <>
      <PageHeader title="Speaking">
        <p>Record yourself, listen back, and judge your own fluency. Recordings never leave your device. The sample answers belong to made-up people: copy the shape, not the story.</p>
      </PageHeader>
      <div className="grid gap-x-10 lg:grid-cols-3">
        <Section title="Part 1: short questions" id="part1"><ItemList rows={PART1_SETS.map(row(() => "4 questions about you"))} /></Section>
        <Section title="Part 2: cue cards" id="part2"><ItemList rows={CUE_CARDS.map(row(() => "1 minute to prepare, 2 minutes to talk"))} /></Section>
        <Section title="Part 3: discussion" id="part3"><ItemList rows={PART3_SETS.map(row(() => "4 deeper questions"))} /></Section>
      </div>
    </>
  );
}
