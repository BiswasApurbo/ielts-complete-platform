"use client";
import Link from "next/link";
import { useState } from "react";
import { openMistakes } from "@/lib/analytics";
import { TRAPS, TYPE_LABELS } from "@/lib/labels";
import { STATUS_TEXT, trapFor } from "@/lib/marking";
import { recordWork, setState, useApp, useReady } from "@/lib/store";
import type { SkillType, TrapId } from "@/lib/types";
import { Empty, formatWhen, Loading } from "./ui";

export interface MistakeInfo {
  prompt: string;
  answer: string;
  explanation: string;
  quote: string;
  href: string;
  source: string;
}

export function Mistakes({ info }: { info: Record<string, MistakeInfo> }) {
  const ready = useReady();
  const attempts = useApp((s) => s.attempts);
  const [type, setType] = useState<SkillType | "all">("all");
  const [trap, setTrap] = useState<TrapId | "all">("all");
  const [done, setDone] = useState(false);
  if (!ready) return <Loading />;
  const all = openMistakes(attempts).filter((m) => info[m.result.questionId]);
  if (all.length === 0) return <Empty>No open mistakes. A question leaves this list when you answer it correctly on a later try. <Link className="link" href="/reading">Do a drill</Link>.</Empty>;
  const trapOf = (m: (typeof all)[number]) => trapFor(m.result) ?? m.result.trap;
  const types = [...new Set(all.map((m) => m.attempt.type))];
  const traps = [...new Set(all.map(trapOf))];
  const t = types.includes(type as SkillType) ? type : "all";
  const p = traps.includes(trap as TrapId) ? trap : "all";
  const shown = all.filter((m) => (t === "all" || m.attempt.type === t) && (p === "all" || trapOf(m) === p));
  return (
    <>
      <div className="mb-6 flex flex-wrap gap-x-6 gap-y-3">
        <label>
          <span className="block text-sm text-dust">Question type</span>
          <select className="field mt-1" value={t} onChange={(e) => setType(e.target.value as SkillType | "all")}>
            <option value="all">All types</option>
            {types.map((x) => <option key={x} value={x}>{TYPE_LABELS[x]}</option>)}
          </select>
        </label>
        <label>
          <span className="block text-sm text-dust">Trap</span>
          <select className="field mt-1" value={p} onChange={(e) => setTrap(e.target.value as TrapId | "all")}>
            <option value="all">All traps</option>
            {traps.map((x) => <option key={x} value={x}>{TRAPS[x].label}</option>)}
          </select>
        </label>
      </div>
      <p role="status" className="mb-3 text-dust">{shown.length} of {all.length} open {all.length === 1 ? "mistake" : "mistakes"}</p>
      <ul className="border-t border-line">
        {shown.map((m) => {
          const q = info[m.result.questionId];
          return (
            <li key={m.result.questionId} className="border-b border-line px-2 py-4">
              <p className="text-sm text-dust">{TYPE_LABELS[m.attempt.type]}, {q.source}, {formatWhen(m.attempt.finishedAt)}</p>
              <p className="mt-1 max-w-[70ch] font-semibold">{q.prompt}</p>
              <p className="mt-1">You: <span className="text-bad">{m.result.given.join(", ") || "no answer"}</span> <span className="text-dust">({STATUS_TEXT[m.result.status].toLowerCase()})</span></p>
              <p>Answer: <strong className="text-good">{q.answer}</strong></p>
              <p className="mt-1 max-w-[70ch]">{q.explanation}</p>
              <p className="mt-1 max-w-[70ch] text-dust">Proof: <q className="font-serif text-chalk">{q.quote}</q></p>
              <p className="mt-1 text-sm text-dust">Trap: {TRAPS[trapOf(m)].label}</p>
              <Link className="link inline-flex min-h-9 items-center text-sm" href={q.href}>Do this drill again</Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-6">
        <button type="button" className="btn btn-primary" disabled={done} onClick={() => {
          setState((s) => recordWork(s, (x) => x.kind === "mistakes"));
          setDone(true);
        }}>{done ? "Marked as reviewed today" : "I have gone over these"}</button>
        <p className="mt-2 text-sm text-dust">This ticks the task in your plan. The mistakes stay here until you answer them correctly.</p>
      </div>
    </>
  );
}
