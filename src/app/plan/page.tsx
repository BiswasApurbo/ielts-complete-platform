import type { Metadata } from "next";
import { Plan } from "@/components/Plan";
import { PageHeader } from "@/components/ui";
import { CATALOG } from "@/content/catalog";

export const metadata: Metadata = { title: "Study plan" };

export default function PlanPage() {
  return (
    <>
      <PageHeader title="Study plan"><p>A list for every day until your exam. If you miss a day, the work moves forward and you see what that costs.</p></PageHeader>
      <Plan catalog={CATALOG} />
    </>
  );
}
