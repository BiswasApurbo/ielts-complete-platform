import type { Metadata } from "next";
import { Mistakes, type MistakeInfo } from "@/components/Mistakes";
import { PageHeader } from "@/components/ui";
import { getScript, LISTENING_DRILLS } from "@/content/listening";
import { getPassage, READING_DRILLS } from "@/content/reading";
import type { Drill } from "@/lib/types";

export const metadata: Metadata = { title: "Mistake notebook" };

/** The sentence or box a gap sits in, with the gap shown as a line. */
function gapContext(d: Drill, index: number): string {
  const lines = d.body?.split("\n") ?? d.diagram?.parts.map((p) => `${p.label}: ${p.text}`) ?? [];
  const token = `[[${index + 1}]]`;
  const line = lines.find((l) => l.includes(token)) ?? "";
  const sentence = line.split(/(?<=[.!?])\s+/).find((s) => s.includes(token)) ?? line;
  return sentence.replace(token, "____").replace(/\[\[\d+\]\]/g, "(\u2026)");
}

function info(d: Drill, source: string): [string, MistakeInfo][] {
  return d.questions.map((q, i) => {
    const options = q.options ?? d.options;
    return [q.id, {
      prompt: (d.body || d.diagram) ? gapContext(d, i) : q.prompt,
      answer: options ? q.answer.map((k) => `${k}. ${options.find((o) => o.key === k)?.text}`).join("; ") : q.answer[0],
      explanation: q.explanation,
      quote: q.evidence.quote,
      href: `/${d.module}/drill/${d.id}`,
      source,
    }];
  });
}

const INFO = Object.fromEntries([
  ...READING_DRILLS.flatMap((d) => info(d, getPassage(d.sourceId)!.title)),
  ...LISTENING_DRILLS.flatMap((d) => info(d, getScript(d.sourceId)!.title)),
]);

export default function MistakesPage() {
  return (
    <>
      <PageHeader title="Mistake notebook" back={{ href: "/analytics", label: "Progress" }}>
        <p>Every Reading and Listening question whose latest answer was wrong. Cover the answer and try to explain it before you read on.</p>
      </PageHeader>
      <Mistakes info={INFO} />
    </>
  );
}
