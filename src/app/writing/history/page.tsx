import type { Metadata } from "next";
import { EssayHistory } from "@/components/EssayHistory";
import { PageHeader } from "@/components/ui";
import { WRITING_TASKS } from "@/content/writing";

export const metadata: Metadata = { title: "Saved essays" };

export default function HistoryPage() {
  return (
    <>
      <PageHeader title="Saved essays" back={{ href: "/writing", label: "Writing" }} />
      <EssayHistory titles={Object.fromEntries(WRITING_TASKS.map((t) => [t.id, t.title]))} />
    </>
  );
}
