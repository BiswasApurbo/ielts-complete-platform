import { WRITING_TASKS } from "@/content/writing";
import { answer, expect, fakeSpeech, readState, showQuestions, submit, test, toneMicrophone } from "./helpers";
import { LISTENING_DRILLS, SCRIPTS } from "@/content/listening";

test("a recording plays each part with different voices and hides the transcript until submission", async ({ page }) => {
  await fakeSpeech(page);
  const s = SCRIPTS[0];
  await page.goto(`/listening/script/${s.id}`);
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.getByText("Part 1 is finished")).toBeVisible({ timeout: 20_000 });
  const spoken = await page.evaluate(() => (window as unknown as { spoken: { text: string; voice: string }[] }).spoken);
  expect(spoken.map((x) => x.text)).toEqual([s.segments[0].announce, ...s.segments[0].lines.map((l) => l.text)]);
  expect(new Set(spoken.slice(1).map((x) => x.voice)).size).toBe(2);
  expect(await page.locator("main").innerText()).not.toContain(s.segments[0].lines[1].text);
  await page.getByRole("button", { name: "Part 2" }).click();
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.getByText("The recording is finished.")).toBeVisible({ timeout: 20_000 });
  for (const d of LISTENING_DRILLS.filter((x) => x.sourceId === s.id)) await answer(page, d, (i) => d.questions[i].answer);
  await submit(page);
  await expect(page.getByText("out of 10")).toBeVisible();
  const tab = page.getByRole("button", { name: "Transcript", exact: true });
  if (await tab.isVisible()) await tab.click();
  await expect(page.getByText(s.segments[0].lines[1].text)).toBeVisible();
});

test("pause continues from the same line", async ({ page }) => {
  await fakeSpeech(page, { msPerLine: 300 });
  await page.goto("/listening/script/l3");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.waitForFunction(() => (window as unknown as { spoken: unknown[] }).spoken.length === 3);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.waitForTimeout(800);
  const n = await page.evaluate(() => (window as unknown as { spoken: unknown[] }).spoken.length);
  expect(n).toBe(3);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForFunction(() => (window as unknown as { spoken: unknown[] }).spoken.length === 4);
  const spoken = await page.evaluate(() => (window as unknown as { spoken: { text: string }[] }).spoken.map((x) => x.text));
  expect(spoken[3]).toBe(spoken[2]);
});

test("without a voice, the transcript can be read and is not counted as listening", async ({ page }) => {
  await fakeSpeech(page, { voices: false });
  await page.goto("/listening/drill/l1-form");
  await page.getByRole("button", { name: "Read the transcript instead" }).click();
  await expect(page.getByRole("article", { name: "Transcript" })).toBeVisible();
  await showQuestions(page);
  await submit(page);
  await submit(page);
  await expect(page.getByText("not counted in your listening scores")).toBeVisible();
  expect((await readState(page)).attempts[0].withoutAudio).toBe(true);
});

test("a voice that ends at once without a sound is reported, not counted as played", async ({ page }) => {
  await fakeSpeech(page, { silent: true });
  await page.goto("/listening/script/l1");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.getByText("The browser voice did not start.")).toBeVisible();
  await expect(page.getByText("Part 1 is finished")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Read the transcript instead" })).toBeVisible();
  await page.goto("/vocabulary/education");
  await page.getByRole("button", { name: "Hear curriculum" }).click();
  await expect(page.getByText("The browser voice did not start.")).toBeVisible();
});

test("spelling practice marks, corrects and keeps missed words", async ({ page }) => {
  await fakeSpeech(page);
  await page.goto("/listening/spelling");
  await page.getByLabel("Type the word").fill("Tusday");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Not correct.")).toBeVisible();
  await page.keyboard.press("Enter");
  await page.getByLabel("Type the word").fill("wednesday");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Correct: Wednesday")).toBeVisible();
  await expect(page.getByLabel("Word group")).toContainText("Words I missed (1)");
});

for (const t of WRITING_TASKS) {
  test(`${t.id}: figure, editor and sample in the right order`, async ({ page }) => {
    await page.goto(`/writing/${t.id}`);
    await expect(page.getByLabel("Your answer")).toBeVisible();
    expect(await page.locator("main figure").count()).toBe(t.task === 1 ? 1 : 0);
    expect(await page.locator("main figure table").count()).toBe(t.kind === "table" ? 1 : 0);
    await expect(page.getByText(t.sample[1])).toBeHidden();
    await page.getByRole("button", { name: "Show sample and notes" }).click();
    await expect(page.getByText(t.sample[1])).toBeVisible();
    const tops = await page.evaluate(() => ["figure", "#essay", "#sample"].map((s) => document.querySelector(`main ${s}`)?.getBoundingClientRect().top ?? -1e9));
    expect(tops[0]).toBeLessThan(tops[1]);
    expect(tops[1]).toBeLessThan(tops[2]);
    if (t.figure?.kind === "bar" && (page.viewportSize()?.width ?? 0) > 600) {
      const texts = await page.locator("main figure svg text").allTextContents();
      for (const v of t.figure.series.flatMap((s) => s.values)) expect(texts).toContain(String(v));
    }
  });
}

test("essay: hints react, versions are saved, history opens them again", async ({ page }) => {
  await page.goto("/writing/w1-line-1");
  const box = page.getByLabel("Your answer");
  await box.fill("The line graph below shows the number of trips made each day.\n\nThis essay will explain it.");
  await expect(page.getByText("words in a row from the question")).toBeVisible();
  await expect(page.getByText("No overview signal found")).toBeVisible();
  await page.getByLabel("My introduction says the question in my own words").check();
  await page.getByRole("button", { name: "Save essay" }).click();
  await expect(page.getByText("Saved with 1 of 7 checks.")).toBeVisible();
  await box.fill("Second version of my answer.");
  await page.waitForTimeout(1300);
  await page.reload();
  await expect(page.getByLabel("Your answer")).toHaveValue("Second version of my answer.");
  await page.getByRole("button", { name: "Save essay" }).click();
  await page.goto("/writing/history");
  await expect(page.locator("details")).toHaveCount(2);
  await page.locator("summary").nth(1).click();
  await page.getByRole("link", { name: "Open in the editor" }).click();
  await expect(page.getByLabel("Your answer")).toHaveValue(/This essay will explain it/);
  await page.getByRole("button", { name: "Clear and start again" }).click();
  await page.getByRole("button", { name: "Clear it" }).click();
  await expect(page.getByLabel("Your answer")).toHaveValue("");
});

test("cue card: one minute to prepare, two to talk, recording stops by itself and plays", async ({ page }) => {
  await toneMicrophone(page);
  await page.clock.install();
  await page.goto("/speaking");
  await page.locator("#part2 a").first().click();
  await page.getByRole("button", { name: "Start preparing" }).click();
  await expect(page.getByRole("timer")).toHaveText("1:00");
  await page.clock.runFor(30_000);
  await expect(page.getByRole("timer")).toHaveText("0:30");
  await page.clock.runFor(30_500);
  await expect(page.getByText("Speak now: recording")).toBeVisible();
  await expect(page.getByRole("timer")).toHaveText(/2:00|1:59/);
  await page.waitForTimeout(1500);
  await page.clock.runFor(121_000);
  await expect(page.getByText("Finished", { exact: true })).toBeVisible();
  await expect(page.locator("audio")).toHaveCount(1);
  await page.getByLabel("I kept talking without long stops").check();
  await page.getByRole("button", { name: "Save review" }).click();
  await expect(page.getByText("Saved to your progress.")).toBeVisible();
  expect((await readState(page)).attempts[0]).toMatchObject({ type: "s-part2", basis: "self", score: 1, total: 8 });
});

test("a recording can really be played back and deleted", async ({ page }) => {
  await toneMicrophone(page);
  await page.goto("/speaking");
  await page.locator("#part1 a").first().click();
  await page.getByRole("button", { name: "Record my answer" }).click();
  await expect(page.getByRole("button", { name: /Stop recording/ })).toBeVisible();
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: /Stop recording/ }).click();
  const played = await page.locator("audio").evaluate(async (a: HTMLAudioElement) => {
    a.muted = true;
    await a.play();
    await new Promise((r) => setTimeout(r, 400));
    return a.currentTime;
  });
  expect(played).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Delete recording 1" }).click();
  await expect(page.locator("audio")).toHaveCount(0);
});

for (const [name, text] of [["NotAllowedError", "The microphone is blocked"], ["NotFoundError", "No microphone was found"], ["none", "This browser cannot record sound"]]) {
  test(`recording failure (${name}) is explained and practice continues`, async ({ page }) => {
    await page.addInitScript((n) => {
      Object.defineProperty(navigator, "mediaDevices", { value: n === "none" ? undefined : { getUserMedia: () => Promise.reject(new DOMException("x", n)) } });
    }, name);
    await page.goto("/speaking");
    await page.locator("#part2 a").first().click();
    await page.getByRole("button", { name: "Start preparing" }).click();
    await page.getByRole("button", { name: "Skip to talking" }).click();
    await expect(page.getByRole("alert").filter({ hasText: text })).toBeVisible();
    await expect(page.getByText("Speak now", { exact: true })).toBeVisible();
    await expect(page.getByRole("timer")).toBeVisible();
    await page.getByRole("button", { name: "I have finished" }).click();
    await expect(page.getByText("Finished", { exact: true })).toBeVisible();
  });
}

test("an unanswered microphone question can be skipped", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "mediaDevices", { value: { getUserMedia: () => new Promise(() => {}) } }));
  await page.goto("/speaking");
  await page.locator("#part2 a").first().click();
  await page.getByRole("button", { name: "Start preparing" }).click();
  await page.getByRole("button", { name: "Skip to talking" }).click();
  await expect(page.getByText("Allow the microphone to begin")).toBeVisible();
  await page.getByRole("button", { name: "Talk without recording" }).click();
  await expect(page.getByText("Speak now", { exact: true })).toBeVisible();
});
