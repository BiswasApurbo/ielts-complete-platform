"use client";
import Link from "next/link";
import { formatDay } from "@/lib/dates";
import type { CatalogItem } from "@/lib/focus";
import { setTaskDone, type PlanTask } from "@/lib/plan";
import { setState, touchDay, useApp } from "@/lib/store";
import { taskHref, taskTitle } from "@/lib/taskLink";
import { ModuleDot } from "./ui";

export function PlanTaskRow({ task, catalog }: { task: PlanTask; catalog: CatalogItem[] }) {
  const attempts = useApp((s) => s.attempts);
  const title = taskTitle(task);
  return (
    <li className="flex items-center gap-3 border-b border-line px-1 py-1.5">
      <label className="grid size-11 flex-none place-items-center">
        <input
          type="checkbox"
          checked={task.done}
          aria-label={`Done: ${title}`}
          onChange={(e) => {
            const done = e.target.checked;
            setState((s) => {
              const next = s.plan ? { ...s, plan: setTaskDone(s.plan, task.id, done) } : s;
              return done ? touchDay(next) : next;
            });
          }}
        />
      </label>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          {task.module && <ModuleDot module={task.module} />}
          <Link href={taskHref(task, catalog, attempts)} className={`min-h-9 content-center font-semibold hover:text-yellow hover:underline ${task.done ? "text-dust line-through" : ""}`}>{title}</Link>
        </span>
        {task.movedFrom.length > 0 && <span className="block text-sm text-yellow">Moved from {formatDay(task.movedFrom.at(-1)!)}{task.movedFrom.length > 1 ? ` (moved ${task.movedFrom.length} times)` : ""}</span>}
      </span>
      <span className="text-sm whitespace-nowrap text-dust tabular-nums">{task.minutes} min</span>
    </li>
  );
}
