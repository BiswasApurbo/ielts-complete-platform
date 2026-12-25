import Link from "next/link";
import { PageHeader } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <PageHeader title="This page does not exist">The link may be old or mistyped.</PageHeader>
      <Link href="/" className="btn btn-primary">Go to the dashboard</Link>
    </>
  );
}
