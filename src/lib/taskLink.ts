/** Turns a plan task into a title and a link to the best item for it right now. */
import { TYPE_LABELS } from "./labels";
import { pickItem, type CatalogItem } from "./focus";
import type { PlanTask } from "./plan";
import type { Attempt } from "./types";

export function taskTitle(t: PlanTask): string {
  switch (t.kind) {
    case "vocabulary":
      return "Vocabulary review";
    case "mistakes":
      return "Go over your mistakes";
    case "full-set":
      return "Full reading set, one passage";
    default: {
      const name = t.type ? TYPE_LABELS[t.type] : "Practice";
      if (!t.short) return name;
      if (t.type?.startsWith("w2-")) return `${name}: plan and introduction only`;
      if (t.type?.startsWith("w1-")) return `${name}: introduction and overview only`;
      return `${name}: half a drill`;
    }
  }
}

/** Reading sets, least practised first. Drill ids start with the passage id: "r2-tfng". */
function nextPassage(catalog: CatalogItem[], attempts: Attempt[]): string {
  const ids = [...new Set(catalog.filter((c) => c.module === "reading").map((c) => c.id.split("-")[0]))];
  const count = (id: string) => attempts.filter((a) => a.itemId.startsWith(`${id}-`)).length;
  return ids.sort((a, b) => count(a) - count(b) || a.localeCompare(b))[0];
}

export function taskHref(t: PlanTask, catalog: CatalogItem[], attempts: Attempt[]): string {
  if (t.kind === "vocabulary") return "/vocabulary/review";
  if (t.kind === "mistakes") return "/analytics/mistakes";
  if (t.kind === "full-set") return `/reading/passage/${nextPassage(catalog, attempts)}`;
  return pickItem(catalog.filter((c) => c.type === t.type), attempts)?.href ?? "/";
}
