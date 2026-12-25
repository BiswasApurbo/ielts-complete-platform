"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { checklistFor } from "@/lib/essayCheck";
import { setState, useApp, useReady } from "@/lib/store";
import { Empty, formatSeconds, formatWhen, Loading } from "./ui";

export function EssayHistory({ titles }: { titles: Record<string, string> }) {
  const ready = useReady();
  if (!ready) return <Loading />;
  return <Suspense fallback={<Loading />}><History titles={titles} /></Suspense>;
}

function History({ titles }: { titles: Record<string, string> }) {
  const wanted = useSearchParams().get("essay");
  const essays = useApp((s) => s.essays);
  const [asking, setAsking] = useState<string | null>(null);
  const list = [...essays].sort((a, b) => b.savedAt - a.savedAt);
  if (list.length === 0) {
    return <Empty>You have not saved an essay yet. <Link href="/writing" className="link">Choose a writing task</Link>.</Empty>;
  }
  return (
    <ul className="border-t border-line">
      {list.map((e) => (
        <li key={e.id} className="border-b border-line py-2">
          <details open={e.id === wanted}>
            <summary className="min-h-11 px-2 py-2">
              <span className="font-semibold">{titles[e.taskId] ?? "Removed task"}</span>
              <span className="block text-sm text-dust">
                {formatWhen(e.savedAt)}, {e.words} words{e.seconds > 0 ? `, ${formatSeconds(e.seconds)}` : ""}, {e.checklist.length} of {checklistFor(e.taskId.startsWith("w1") ? 1 : 2).length} checks
              </span>
            </summary>
            <div className="px-2 pt-2 pb-4">
              <p className="max-w-[68ch] font-serif text-lg whitespace-pre-wrap">{e.text}</p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                {titles[e.taskId] && <Link className="btn btn-small" href={`/writing/${e.taskId}?essay=${e.id}`}>Open in the editor</Link>}
                {asking === e.id ? (
                  <>
                    <span role="alert">Delete this version for good?</span>
                    <button type="button" className="btn btn-small border-bad text-bad" onClick={() => setState((s) => ({ ...s, essays: s.essays.filter((x) => x.id !== e.id) }))}>Delete</button>
                    <button type="button" className="btn btn-small" onClick={() => setAsking(null)}>Keep it</button>
                  </>
                ) : (
                  <button type="button" className="btn btn-small" onClick={() => setAsking(e.id)}>Delete</button>
                )}
              </div>
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
