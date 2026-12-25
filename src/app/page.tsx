import { Dashboard } from "@/components/Dashboard";
import { PageHeader } from "@/components/ui";
import { CATALOG } from "@/content/catalog";

export default function Home() {
  return (
    <>
      <PageHeader title="Dashboard" />
      <Dashboard catalog={CATALOG} />
    </>
  );
}
