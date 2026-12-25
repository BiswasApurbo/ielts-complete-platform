import { test as base, expect, type Page } from "@playwright/test";
import { inputKind } from "@/lib/marking";
import type { Drill } from "@/lib/types";

/** Every test fails on a page error, a console error or a missing page. */
export const test = base.extend<{ watch: void }>({
  watch: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on("pageerror", (e) => problems.push(`page error: ${e.message}`));
      page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
      page.on("response", (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
      await use();
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

/** Test browsers have no voices. This stand-in "speaks" each line quickly and records it. */
export async function fakeSpeech(page: Page, opts: { voices?: boolean; msPerLine?: number; silent?: boolean } = {}) {
  await page.addInitScript(({ voices, ms, silent }) => {
    const w = window as unknown as { spoken: { text: string; voice: string | null; pitch: number }[] };
    w.spoken = [];
    let timer = 0;
    class U extends EventTarget {
      voice: { name: string } | null = null; lang = ""; rate = 1; pitch = 1;
      onstart: (() => void) | null = null; onend: (() => void) | null = null; onerror: ((e: unknown) => void) | null = null;
      constructor(public text: string) { super(); }
    }
    const list = voices ? ["Samantha", "Daniel", "Karen", "Rishi"].map((name) => ({ name, lang: "en-GB", voiceURI: name, default: false, localService: true })) : [];
    const synth = {
      getVoices: () => list,
      speak: (u: U) => {
        w.spoken.push({ text: u.text, voice: u.voice?.name ?? null, pitch: u.pitch });
        if (silent) { timer = window.setTimeout(() => u.onend?.(), 1); return; }
        timer = window.setTimeout(() => { u.onstart?.(); timer = window.setTimeout(() => u.onend?.(), ms); }, 1);
      },
      cancel: () => window.clearTimeout(timer),
      addEventListener: () => {},
    };
    Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: U, configurable: true });
  }, { voices: opts.voices ?? true, ms: opts.msPerLine ?? 5, silent: opts.silent ?? false });
}

export async function showQuestions(page: Page) {
  const tab = page.getByRole("button", { name: "Questions", exact: true });
  if (await tab.isVisible()) await tab.click();
}

export async function answer(page: Page, drill: Drill, pick: (i: number) => string[]) {
  const kind = inputKind(drill);
  for (const [i, q] of drill.questions.entries()) {
    const values = pick(i);
    if (kind === "text") await page.locator(`#q-${q.id}`).fill(values[0]);
    else if (kind === "list") await page.locator(`#q-${q.id}`).selectOption(values[0]);
    else for (const v of values) await page.locator(`input[name="q-${q.id}"][value="${v}"]`).check();
  }
}

export const submit = (page: Page) => page.getByRole("button", { name: /Check my answers|Submit anyway/ }).click();
export const readState = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("ielts-complete-platform") ?? "null"));

export async function noSideScroll(page: Page) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra, `side scroll on ${page.url()}`).toBeLessThanOrEqual(0);
}

/** A microphone made from a tone. MediaRecorder and playback are the browser's real ones. */
export async function toneMicrophone(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "mediaDevices", {
      value: {
        getUserMedia: async () => {
          const ctx = new AudioContext();
          const tone = ctx.createOscillator();
          const out = ctx.createMediaStreamDestination();
          tone.connect(out);
          tone.start();
          return out.stream;
        },
      },
    });
  });
}
