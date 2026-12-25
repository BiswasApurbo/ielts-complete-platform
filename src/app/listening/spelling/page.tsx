import type { Metadata } from "next";
import { SpellingPractice } from "@/components/SpellingPractice";
import { PageHeader } from "@/components/ui";
import { SPELLING_WORDS } from "@/content/listening";

export const metadata: Metadata = { title: "Spelling practice" };

export default function SpellingPage() {
  return (
    <>
      <PageHeader title="Spelling practice" back={{ href: "/listening", label: "Listening" }}>
        <p>These words often lose marks in gap-fill answers. British and American spellings are both accepted when both are standard.</p>
      </PageHeader>
      <SpellingPractice words={SPELLING_WORDS} />
    </>
  );
}
