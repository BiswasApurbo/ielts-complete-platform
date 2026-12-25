"use client";
import Link from "next/link";
import { useMemo } from "react";
import { TYPE_LABELS } from "@/lib/labels";
import { recommend, type CatalogItem } from "@/lib/focus";
import { useApp, useToday } from "@/lib/store";
import type { ModuleId } from "@/lib/types";
import { ModuleDot } from "./ui";

/** The next drills to do, with the reason for each. */
export function FocusList({ catalog, limit = 3 }: { catalog: CatalogItem[]; limit?: number }) {
  const attempts = useApp((s) => s.attempts);
  const modules = useApp((s) => s.settings.modules);
  const today = useToday();
  const recs = useMemo(
    () => today
      ? recommend({
          attempts, catalog, limit,
          modules: (Object.keys(modules) as ModuleId[]).filter((m) => modules[m]),
          // End of today: advice does not flicker during the day.
          now: Date.parse(`${today}T23:59:59`),
        })
      : [],
    [attempts, catalog, limit, modules, today],
  );
  return (
    <ul className="border-t border-line">
      {recs.map((r) => (
        <li key={r.item.id} className="border-b border-line">
          <Link href={r.item.href} className="group flex items-start gap-3 px-2 py-3 hover:bg-panel">
            <span className="mt-2"><ModuleDot module={r.item.module} /></span>
            <span className="min-w-0">
              <span className="block font-semibold group-hover:text-yellow">{TYPE_LABELS[r.type]}: {r.item.title}</span>
              <span className="block text-sm text-dust">{r.reason} About {r.item.minutes} minutes.</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
