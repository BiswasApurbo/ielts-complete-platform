import { LISTENING_DRILLS } from "@/content/listening";
import { PASSAGES, READING_DRILLS } from "@/content/reading";
import { inputKind, maxMarks } from "@/lib/marking";
import { answer, expect, fakeSpeech, noSideScroll, readState, showQuestions, submit, test } from "./helpers";

const wrongFor = (d: (typeof READING_DRILLS)[number], i: number): string[] => {
  const q = d.questions[i];
  switch (inputKind(d)) {
    case "text": return ["zzz"];
    case "tfng": return [q.answer[0] === "TRUE" ? "FALSE" : "TRUE"];
    case "list": return [d.options!.find((o) => !q.answer.includes(o.key))!.key];
    default: return [q.options!.find((o) => !q.answer.includes(o.key))!.key];
  }
};

for (const d of [...READING_DRILLS, ...LISTENING_DRILLS]) {
  test(`${d.id}: right answers get full marks, wrong ones are explained, retry is clean`, async ({ page }) => {
    await fakeSpeech(page);
    await page.goto(`/${d.module}/drill/${d.id}`);
    await showQuestions(page);
    const total = d.questions.reduce((n, q) => n + maxMarks(q), 0);
    if (d.module === "listening") await expect(page.getByRole("article", { name: "Transcript" })).toHaveCount(0);

    await answer(page, d, (i) => d.questions[i].answer);
    await submit(page);
    await expect(page.getByText(`out of ${total}`)).toBeVisible();
    await expect(page.getByText("Every answer is right.")).toBeVisible();
    await expect(page.locator("form").getByText(d.questions[0].explanation)).toBeVisible();
    await noSideScroll(page);

    await page.getByRole("button", { name: "Try again", exact: true }).click();
    await showQuestions(page);
    await answer(page, d, (i) => wrongFor(d, i));
    await submit(page);
    // A choose-two question with one wrong letter is unfinished, so the page asks once.
    if (await page.getByRole("button", { name: "Submit anyway" }).isVisible()) await submit(page);
    await expect(page.locator("form [role=status]").first()).toContainText(`0 out of ${total}`);
    await page.getByRole("button", { name: /^Show in (passage|transcript), question 1$/ }).click();
    await expect(page.locator(".mark-evidence").first()).toBeInViewport();
    const s = await readState(page);
    expect(s.attempts.map((a: { score: number }) => a.score)).toEqual([total, 0]);
    expect(s.drafts).toEqual({});
  });
}

test("a full reading set scores each drill on its own", async ({ page }) => {
  const p = PASSAGES[0];
  const drills = READING_DRILLS.filter((d) => d.sourceId === p.id);
  await page.goto(`/reading/passage/${p.id}`);
  await showQuestions(page);
  for (const d of drills) await answer(page, d, (i) => d.questions[i].answer);
  await submit(page);
  await expect(page.getByText("Every answer is right.")).toBeVisible();
  const s = await readState(page);
  expect(s.attempts.map((a: { type: string }) => a.type)).toEqual(drills.map((d) => d.type));
});

test("highlights, underlines and answers survive a reload, then stay with the attempt", async ({ page, isMobile }) => {
  await page.goto("/reading/drill/r1-tfng");
  await page.evaluate(() => {
    const node = document.querySelector('[data-ref="A"]')!.firstChild!;
    const range = document.createRange();
    range.setStart(node, 0);
    range.setEnd(node, 12);
    getSelection()!.removeAllRanges();
    getSelection()!.addRange(range);
  });
  await page.getByRole("button", { name: "Highlight", exact: true }).click();
  await expect(page.locator(".mark-highlight")).toHaveText("For much of ");
  await page.getByRole("button", { name: "By sentence" }).click();
  await page.getByRole("button", { name: "Underline", exact: true }).click();
  await page.locator('[data-ref="B"] [role=button]').first().focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".mark-underline")).toHaveCount(1);
  await showQuestions(page);
  await page.locator('input[name="q-r1-tfng-1"][value="TRUE"]').check();
  await page.waitForTimeout(600);
  await page.reload();
  await expect(page.getByText("Your unfinished work was kept.")).toBeVisible();
  await expect(page.locator(".mark-highlight")).toHaveCount(1);
  await expect(page.locator(".mark-underline")).toHaveCount(1);
  await showQuestions(page);
  await expect(page.locator('input[name="q-r1-tfng-1"][value="TRUE"]')).toBeChecked();
  await submit(page);
  await expect(page.getByRole("alert").filter({ hasText: "5 questions are not finished" })).toBeVisible();
  await submit(page);
  await page.getByRole("button", { name: "Try again", exact: true }).click();
  await expect(page.locator(".mark-highlight")).toHaveCount(0);
  await page.getByRole("link", { name: /with your highlights/ }).click();
  await expect(page.getByText("You are looking at your attempt")).toBeVisible();
  if (isMobile) await page.getByRole("button", { name: "Passage", exact: true }).click();
  await expect(page.locator(".mark-highlight")).toHaveCount(1);
  await showQuestions(page);
  await page.getByRole("link", { name: "New attempt" }).click();
  await expect(page.getByText("You are looking at your attempt")).toHaveCount(0);
});

test("a drill works with the keyboard alone", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard test");
  await page.goto("/reading/drill/r2-tfng");
  await page.locator('input[name="q-r2-tfng-1"]').first().focus();
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Space");
    if (i % 2) await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Tab");
  }
  await expect(page.getByRole("button", { name: "Check my answers" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText("out of 6")).toBeVisible();
});

test("too many words gives a warning and no mark", async ({ page }) => {
  await page.goto("/reading/drill/r2-sentence");
  await showQuestions(page);
  await page.locator("#q-r2-sentence-1").fill("the ribbon of paper");
  await expect(page.getByText("is 4 words. The limit is 2")).toBeVisible();
});
