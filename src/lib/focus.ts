/** Focus-drill recommendation engine. Pure: same input, same advice. */
import { typeSkill, type TypeSkill } from "./analytics";
import { TYPE_LABELS } from "./labels";
import type { Attempt, ModuleId, SkillType } from "./types";

export interface CatalogItem {
  id: string;
  type: SkillType;
  module: ModuleId;
  title: string;
  href: string;
  minutes: number;
}

export interface TypeNeed {
  type: SkillType;
  module: ModuleId;
  /** 0 (fine) to about 1.15 (urgent). */
  need: number;
  skill: TypeSkill;
}

const DAY = 86_400_000;

/**
 * need = (1 - mastery) + up to 0.15 when the type has not been practised for a while.
 * An untested type gets 0.5: above a type you do well in, below a type you are known to fail.
 */
export function typeNeed(type: SkillType, attempts: Attempt[], now: number): TypeNeed {
  const skill = typeSkill(type, attempts);
  let need = 0.5;
  if (skill.level !== "new" && skill.mastery !== null && skill.lastAt !== null) {
    const idle = Math.max(0, now - skill.lastAt) / DAY;
    need = 1 - skill.mastery + 0.15 * Math.min(1, idle / 21);
  }
  return { type, module: skill.module, need, skill };
}

export function rankNeeds(types: SkillType[], attempts: Attempt[], now: number): TypeNeed[] {
  // Equal needs take turns between modules, so a new student does not get four reading drills in a row.
  const turn: Record<string, number> = {};
  return types
    .map((t, order) => {
      const n = typeNeed(t, attempts, now);
      turn[n.module] = (turn[n.module] ?? 0) + 1;
      return { n, i: turn[n.module] * 1000 + order };
    })
    .sort((a, b) => b.n.need - a.n.need || a.i - b.i)
    .map((x) => x.n);
}

/** New item first, then the one with the lowest latest score, then the one done longest ago. */
export function pickItem(items: CatalogItem[], attempts: Attempt[]): CatalogItem | null {
  if (items.length === 0) return null;
  const info = items.map((item, i) => {
    const last = attempts.filter((a) => a.itemId === item.id).sort((a, b) => b.finishedAt - a.finishedAt)[0];
    return { item, i, ratio: last && last.total ? last.score / last.total : -1, at: last?.finishedAt ?? 0 };
  });
  info.sort((a, b) => a.ratio - b.ratio || a.at - b.at || a.i - b.i);
  return info[0].item;
}

export interface Recommendation {
  item: CatalogItem;
  type: SkillType;
  need: number;
  reason: string;
}

export function recommend(input: {
  attempts: Attempt[];
  catalog: CatalogItem[];
  modules: ModuleId[];
  now: number;
  limit?: number;
}): Recommendation[] {
  const { attempts, catalog, modules, now, limit = 3 } = input;
  const items = catalog.filter((c) => modules.includes(c.module));
  const types = [...new Set(items.map((c) => c.type))];
  return rankNeeds(types, attempts, now)
    .slice(0, limit)
    .map(({ type, need, skill }) => {
      const item = pickItem(items.filter((c) => c.type === type), attempts)!;
      return { item, type, need, reason: explain(skill, now) };
    });
}

function explain(s: TypeSkill, now: number): string {
  const name = TYPE_LABELS[s.type];
  if (s.attempts === 0) return `You have not tried ${name} yet.`;
  if (s.level === "new" || s.mastery === null) return `Only ${s.evidence} marks so far in ${name}. A few more will show your level.`;
  const pct = Math.round(s.mastery * 100);
  const idle = s.lastAt === null ? 0 : Math.floor((now - s.lastAt) / DAY);
  const measure = s.module === "writing" || s.module === "speaking" ? "self-check level" : "recent level";
  if (s.level === "strong") return `Your ${measure} is ${pct}%. Keep it fresh${idle > 6 ? `: last practised ${idle} days ago` : ""}.`;
  return `Your ${measure} is ${pct}%${idle > 6 ? `, and you last practised ${idle} days ago` : ""}.`;
}
