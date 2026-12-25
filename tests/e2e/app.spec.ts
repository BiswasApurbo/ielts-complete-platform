import AxeBuilder from "@axe-core/playwright";
import { READING_DRILLS } from "@/content/reading";
import { answer, expect, fakeSpeech, noSideScroll, readState, showQuestions, submit, test } from "./helpers";

test("plan: make it, tick it, miss days, see the moved load, rebuild", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-03-02T09:00:00"));
  await page.goto("/plan");
  await page.getByRole("button", { name: "Create plan" }).click();
  await expect(page.getByText("Choose your exam date.")).toBeVisible();
  await page.getByLabel("Exam date").fill("2026-03-20");
  await page.getByRole("button", { name: "Create plan" }).click();
  await expect(page.getByText("days to go")).toBeVisible();
  const before = (await readState(page)).plan;
  const tasks = (p: { days: { tasks: { id: string }[] }[] }) => p.days.flatMap((d) => d.tasks.map((t) => t.id)).sort();
  await page.locator("#today input[type=checkbox]").first().check();

  await page.clock.setFixedTime(new Date("2026-03-04T09:00:00"));
  await page.reload();
  await expect(page.getByText(/unfinished tasks were moved to the coming days/)).toBeVisible();
  await expect(page.getByText(/Moved from (Mon|Tue)/).first()).toBeVisible();
  await expect(page.getByText(/over your 60/).first()).toBeVisible();
  const after = (await readState(page)).plan;
  expect(tasks(after)).toEqual(tasks(before));
  await page.getByRole("button", { name: "OK", exact: true }).click();
  await page.getByRole("button", { name: "Rebuild from my latest scores" }).click();
  await expect(page.getByText("now follow your latest scores")).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("link", { name: "16 days to the exam" })).toBeVisible();

  await page.clock.setFixedTime(new Date("2026-03-20T07:00:00"));
  await page.reload();
  await expect(page.getByText("Your exam is today")).toBeVisible();
  await page.clock.setFixedTime(new Date("2026-03-25T07:00:00"));
  await page.goto("/plan");
  await expect(page.getByText("Your exam date has passed")).toBeVisible();
});

test("a finished drill ticks today's plan and feeds analytics", async ({ page }) => {
  await page.goto("/plan");
  const date = new Date(Date.now() + 20 * 86_400_000).toISOString().slice(0, 10);
  await page.getByLabel("Exam date").fill(date);
  await page.getByRole("button", { name: "Create plan" }).click();
  await expect(page.getByText("days to go")).toBeVisible();
  const first = (await readState(page)).plan.days[0].tasks.find((t: { type: string }) => t.type === "matching-headings");
  expect(first).toBeTruthy();
  const d = READING_DRILLS.find((x) => x.type === "matching-headings")!;
  await page.goto(`/reading/drill/${d.id}`);
  await showQuestions(page);
  await answer(page, d, (i) => [i === 0 ? d.questions[0].answer[0] : d.options!.at(-1)!.key]);
  await submit(page);
  await expect(page.getByText(`out of ${d.questions.length}`)).toBeVisible();
  const s = await readState(page);
  expect(s.plan.days[0].tasks.find((t: { id: string }) => t.id === first.id).done).toBe(true);
  await page.goto("/analytics");
  await expect(page.locator("#weak")).toContainText("Matching headings");
  await expect(page.locator("#focus a").first()).toContainText("Matching headings");
  await expect(page.locator("#traps li").first()).toBeVisible();
  await page.getByRole("link", { name: /Open \d+ mistake/ }).click();
  await expect(page.getByText(`${d.questions.length - 1} of ${d.questions.length - 1} open mistakes`)).toBeVisible();
});

test("vocabulary review by keyboard, with a missed word coming back", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard test");
  await fakeSpeech(page);
  await page.goto("/vocabulary/review?topic=education");
  const word = await page.locator("main h2").innerText();
  await page.keyboard.press("Space");
  await expect(page.locator('p[lang="bn"]')).toBeVisible();
  await page.keyboard.press("1");
  await expect(page.locator("main h2")).not.toHaveText(word);
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Space");
    await expect(page.getByRole("button", { name: "I knew it" })).toBeVisible();
    await page.keyboard.press("2");
    if (i < 11) await expect(page.getByRole("button", { name: "Show the answer" })).toBeVisible();
  }
  await expect(page.getByText("Session finished")).toBeVisible();
  const s = await readState(page);
  expect(Object.keys(s.vocab)).toHaveLength(12);
  expect(s.activeDays).toHaveLength(1);
});

test("settings: timers, modules, export, import and delete", async ({ page, isMobile }) => {
  await fakeSpeech(page);
  await page.goto("/settings");
  await page.getByLabel("Show timers").uncheck();
  await page.getByRole("checkbox", { name: "Speaking", exact: true }).uncheck();
  if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.getByRole("navigation").getByRole("link", { name: "Speaking" })).toHaveCount(0);
  if (isMobile) await page.keyboard.press("Escape");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export progress" }).click();
  const path = await (await download).path();
  await page.getByRole("button", { name: "Delete everything" }).click();
  await page.getByRole("button", { name: "Delete everything now" }).click();
  await expect(page.getByLabel("Show timers")).toBeChecked();
  await page.getByLabel("Progress file").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(page.getByText("not exported from IELTS Complete Platform")).toBeVisible();
  await page.getByLabel("Progress file").setInputFiles(path);
  await page.getByRole("button", { name: "Replace my progress" }).click();
  await expect(page.getByLabel("Show timers")).not.toBeChecked();
  await page.goto("/reading/drill/r1-tfng");
  await showQuestions(page);
  await expect(page.getByRole("button", { name: "Check my answers" })).toBeVisible();
  await expect(page.getByRole("timer")).toHaveCount(0);
});

const PAGES = [
  "/", "/plan", "/reading", "/reading/type/tfng", "/reading/drill/r1-headings", "/reading/drill/r1-diagram", "/reading/drill/r3-summary", "/reading/passage/r3",
  "/listening", "/listening/type/l-matching", "/listening/drill/l2-who", "/listening/script/l5", "/listening/spelling",
  "/writing", "/writing/w1-line-1", "/writing/w1-bar-2", "/writing/w1-pie-1", "/writing/w1-table-1", "/writing/w1-map-1", "/writing/w1-process-1", "/writing/w2-opinion-1", "/writing/history",
  "/speaking", "/speaking/s1-home", "/analytics", "/analytics/mistakes", "/vocabulary", "/vocabulary/education", "/vocabulary/review", "/settings",
];
/** Saved work of every kind, so lists and charts are not empty when they are checked. */
async function seed(page: import("@playwright/test").Page) {
  await page.addInitScript(() => {
    if (localStorage.getItem("ielts-complete-platform")) return;
    const now = Date.now();
    const r = (id: string, ok: boolean, trap: string) => ({ questionId: id, given: ["B"], status: ok ? "correct" : "wrong", marks: ok ? 1 : 0, maxMarks: 1, trap });
    const a = (i: number, module: string, type: string, itemId: string, score: number, total: number, extra = {}) => ({ id: `s${i}`, module, type, itemId, basis: module === "writing" ? "self" : "marked", finishedAt: now - (9 - i) * 9e7, seconds: 300, score, total, ...extra });
    localStorage.setItem("ielts-complete-platform", JSON.stringify({
      version: 1,
      attempts: [
        a(1, "reading", "tfng", "r1-tfng", 2, 6, { results: ["1", "2", "3", "4", "5", "6"].map((n, i) => r(`r1-tfng-${n}`, i < 2, "false-vs-not-given")) }),
        a(2, "reading", "matching-headings", "r1-headings", 5, 6), a(3, "reading", "tfng", "r2-tfng", 3, 6), a(4, "reading", "multiple-choice", "r1-mcq", 4, 5),
        a(5, "listening", "l-gap-fill", "l1-form", 3, 6), a(6, "writing", "w1-line", "w1-line-1", 4, 7),
      ],
      essays: [{ id: "e1", taskId: "w1-line-1", text: "Overall, a text.", words: 3, savedAt: now, seconds: 60, checklist: ["words"] }],
      activeDays: [new Date(now).toISOString().slice(0, 10)],
    }));
  });
}
for (const path of PAGES) {
  test(`${path}: accessible, no side scroll, also at 320px`, async ({ page }) => {
    await fakeSpeech(page);
    await seed(page);
    await page.goto(path);
    await expect(page.getByText("Loading your saved work")).toHaveCount(0);
    await noSideScroll(page);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.waitForTimeout(100);
    await noSideScroll(page);
  });
}

test("every internal link leads to a real page", async ({ page, request, isMobile }) => {
  test.skip(isMobile, "same links on both sizes");
  await seed(page);
  const seen = new Set<string>();
  const queue = ["/", "/reading", "/listening", "/writing", "/speaking", "/vocabulary", "/analytics", "/plan", "/settings", "/analytics/mistakes", "/writing/history"];
  for (const p of queue) {
    await page.goto(p);
    for (const h of await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")!))) seen.add(h.split(/[?#]/)[0]);
  }
  expect(seen.size).toBeGreaterThan(80);
  for (const h of seen) expect((await request.get(h)).status(), h).toBe(200);
});
