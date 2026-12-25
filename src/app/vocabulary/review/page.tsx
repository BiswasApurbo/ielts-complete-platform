import type { Metadata } from "next";
import { Review } from "@/components/Vocabulary";
import { PageHeader } from "@/components/ui";
import { VOCAB_TOPICS } from "@/content/vocabulary";

export const metadata: Metadata = { title: "Vocabulary review" };

export default function ReviewPage() {
  return (
    <>
      <PageHeader title="Vocabulary review" back={{ href: "/vocabulary", label: "Vocabulary" }} />
      <Review topics={VOCAB_TOPICS} />
    </>
  );
}
