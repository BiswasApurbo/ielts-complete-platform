import type { Metadata } from "next";
import { SettingsForm } from "@/components/SettingsForm";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings"><p>Changes are saved at once, in this browser only.</p></PageHeader>
      <SettingsForm />
    </>
  );
}
