"use client";
import { useApp, useReady } from "@/lib/store";

/** Latest score for one item, or "New". */
export function ScoreTag({ itemId }: { itemId: string }) {
  const ready = useReady();
  const attempts = useApp((s) => s.attempts);
  if (!ready) return <span className="min-w-14" />;
  const mine = attempts.filter((a) => a.itemId === itemId);
  if (mine.length === 0) return <span className="min-w-14 text-right text-sm text-dust">New</span>;
  const last = mine.reduce((a, b) => (b.finishedAt >= a.finishedAt ? b : a));
  return (
    <span className="min-w-14 text-right text-sm font-bold tabular-nums">
      <span className="sr-only">Last score: </span>{last.score}/{last.total}
    </span>
  );
}
