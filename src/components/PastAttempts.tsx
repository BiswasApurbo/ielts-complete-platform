"use client";
import Link from "next/link";
import { useApp, useReady } from "@/lib/store";
import { formatWhen } from "./ui";

export function PastAttempts({ drillId, href }: { drillId: string; href: string }) {
  const ready = useReady();
  const attempts = useApp((s) => s.attempts);
  const mine = ready ? attempts.filter((a) => a.itemId === drillId).sort((a, b) => b.finishedAt - a.finishedAt) : [];
  if (mine.length === 0) return null;
  return (
    <section className="mt-12" aria-labelledby="past-h">
      <h2 id="past-h" className="mb-2 text-xl font-bold">Your attempts</h2>
      <ul className="border-t border-line">
        {mine.slice(0, 10).map((a) => (
          <li key={a.id} className="border-b border-line">
            <Link href={`${href}?attempt=${a.id}`} className="flex min-h-11 items-center justify-between gap-4 px-2 hover:bg-panel">
              <span>{formatWhen(a.finishedAt)}{a.marks?.length ? ", with your highlights" : ""}</span>
              <span className="font-bold tabular-nums">{a.score}/{a.total}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
