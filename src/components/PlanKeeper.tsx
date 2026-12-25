"use client";
import Link from "next/link";
import { useEffect } from "react";
import { redistribute } from "@/lib/plan";
import { setState, useApp, useToday } from "@/lib/store";

/** Moves unfinished work forward when a day was missed, and tells the student once. */
export function PlanKeeper() {
  const today = useToday();
  const plan = useApp((s) => s.plan);
  const notice = useApp((s) => s.planNotice);

  useEffect(() => {
    if (!today || !plan) return;
    setState((s) => {
      if (!s.plan) return s;
      const r = redistribute(s.plan, today);
      return r.moved.length === 0 ? s : { ...s, plan: r.plan, planNotice: { moved: r.moved.length, on: today } };
    });
  }, [today, plan]);

  if (!notice || !plan) return null;
  return (
    <div role="status" className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-yellow-deep px-4 py-3 sm:px-8">
      <p className="flex-1 basis-64">
        {notice.moved === 1 ? "1 unfinished task was" : `${notice.moved} unfinished tasks were`} moved to the coming days. Nothing was deleted. Those days now show the extra minutes.
      </p>
      <Link href="/plan" className="link">See the plan</Link>
      <button type="button" className="btn btn-small" onClick={() => setState((s) => ({ ...s, planNotice: null }))}>
        OK
      </button>
    </div>
  );
}
