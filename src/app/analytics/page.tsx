import type { Metadata } from "next";
import { Analytics } from "@/components/Analytics";
import { PageHeader } from "@/components/ui";
import { CATALOG } from "@/content/catalog";

export const metadata: Metadata = { title: "Progress" };

export default function AnalyticsPage() {
  return (
    <>
      <PageHeader title="Progress"><p>What you get wrong, why, and what to do about it.</p></PageHeader>
      <Analytics catalog={CATALOG} />
    </>
  );
}
