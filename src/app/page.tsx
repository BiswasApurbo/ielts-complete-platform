import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { NAV } from "@/lib/nav";

export default function Home() {
  return (
    <>
      <PageHeader title="Dashboard"><p>Original practice for IELTS Academic. Your work stays in this browser.</p></PageHeader>
      <ul className="border-t border-line">
        {NAV.filter((n) => n.href !== "/").map((n) => (
          <li key={n.href} className="border-b border-line"><Link className="block px-2 py-3 font-semibold hover:text-yellow" href={n.href}>{n.label}</Link></li>
        ))}
      </ul>
    </>
  );
}
