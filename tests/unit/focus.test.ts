import { describe, expect, it } from "vitest";
import { pickItem, rankNeeds, recommend, type CatalogItem } from "@/lib/focus";
import type { SkillType } from "@/lib/types";
import { moduleOf } from "@/lib/labels";
import { attempt, DAY, T0 } from "./helpers";

const item = (id: string, type: SkillType): CatalogItem => ({ id, type, module: moduleOf(type), title: id, href: `/${id}`, minutes: 10 });
const catalog = [item("t1", "tfng"), item("t2", "tfng"), item("h1", "matching-headings"), item("g1", "l-gap-fill")];
const all = ["reading", "listening", "writing", "speaking"] as const;

describe("rankNeeds", () => {
  it("puts weak above untested above strong", () => {
    const a = [attempt("tfng", 1, 6), attempt("short-answer", 12, 12)];
    expect(rankNeeds(["short-answer", "matching-headings", "tfng"], a, T0).map((n) => n.type)).toEqual(["tfng", "matching-headings", "short-answer"]);
  });
  it("raises need when a type is left alone", () => {
    const a = [attempt("tfng", 5, 6)];
    expect(rankNeeds(["tfng"], a, T0 + 21 * DAY)[0].need).toBeGreaterThan(rankNeeds(["tfng"], a, T0)[0].need);
  });
});

describe("pickItem", () => {
  it("prefers a new drill, then the lowest latest score", () => {
    const done1 = attempt("tfng", 1, 6, 0, { itemId: "t1" });
    expect(pickItem(catalog.slice(0, 2), [done1])!.id).toBe("t2");
    const done2 = attempt("tfng", 5, 6, 1, { itemId: "t2" });
    expect(pickItem(catalog.slice(0, 2), [done1, done2])!.id).toBe("t1");
  });
  it("uses the latest score, not the first", () => {
    const a = [attempt("tfng", 0, 6, 0, { itemId: "t1" }), attempt("tfng", 6, 6, 2, { itemId: "t1" }), attempt("tfng", 3, 6, 1, { itemId: "t2" })];
    expect(pickItem(catalog.slice(0, 2), a)!.id).toBe("t2");
  });
  it("is null with nothing to pick", () => expect(pickItem([], [])).toBeNull());
});

describe("recommend", () => {
  it("leads with the weakest type and explains why", () => {
    const r = recommend({ attempts: [attempt("matching-headings", 1, 6, 0, { itemId: "h1" })], catalog, modules: [...all], now: T0 });
    expect(r[0].item.id).toBe("h1");
    expect(r[0].reason).toContain("%");
    expect(new Set(r.map((x) => x.type)).size).toBe(r.length);
  });
  it("skips switched-off modules and is stable", () => {
    const input = { attempts: [], catalog, modules: ["listening" as const], now: T0 };
    expect(recommend(input).map((r) => r.item.id)).toEqual(["g1"]);
    expect(recommend(input)).toEqual(recommend(input));
  });
});
