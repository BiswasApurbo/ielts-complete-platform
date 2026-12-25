"use client";
/** Wrapper around window.speechSynthesis: voice choice, line-by-line playback, and a watchdog for browsers that go silent. */
import { useSyncExternalStore } from "react";
import type { Speaker } from "./types";

export const speechSupported = () => typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

let voices: SpeechSynthesisVoice[] = [];
let started = false;
const listeners = new Set<() => void>();

function refresh() {
  const next = window.speechSynthesis.getVoices();
  if (next.length !== voices.length || next.some((v, i) => v.voiceURI !== voices[i].voiceURI)) {
    voices = next;
    listeners.forEach((l) => l());
  }
}

function startVoices() {
  if (started || !speechSupported()) return;
  started = true;
  refresh();
  // Voices load late in Chrome; Safari has no event, so check a few times as well.
  window.speechSynthesis.addEventListener?.("voiceschanged", refresh);
  [300, 1000, 2500].forEach((ms) => window.setTimeout(refresh, ms));
}

const NONE: SpeechSynthesisVoice[] = [];
export function useVoices(): SpeechSynthesisVoice[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      startVoices();
      return () => listeners.delete(l);
    },
    () => voices,
    () => NONE,
  );
}

export const isEnglish = (v: SpeechSynthesisVoice) => /^en([-_]|$)/i.test(v.lang);

const FEMALE = /female|samantha|victoria|karen|moira|tessa|fiona|serena|kate|martha|zira|hazel|susan|jenny|aria|sonia|libby|natasha|allison|ava|zoe|catherine|google us english|google uk english female/i;
const MALE = /\bmale|daniel|alex|fred|rishi|aaron|arthur|gordon|oliver|tom\b|david|mark|george|guy|ryan|james|william|google uk english male/i;
/** Joke and effect voices on macOS. */
const NOVELTY = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|kathy|grandma|grandpa|eddy|flo\b|reed|rocko|sandy|shelley/i;

export function englishVoices(all: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const en = all.filter(isEnglish);
  const good = en.filter((v) => !NOVELTY.test(v.name));
  return good.length ? good : en;
}

export interface VoicePick {
  voice: SpeechSynthesisVoice | null;
  pitch: number;
}

/**
 * Give each speaker a voice. The first speaker of the chosen voice's kind uses the voice from
 * Settings; other speakers get a different voice, or a clear change of pitch if there is no other.
 */
export function castVoices(speakers: Speaker[], all: SpeechSynthesisVoice[], chosenURI: string | null): Record<string, VoicePick> {
  const pool = englishVoices(all);
  const chosen = pool.find((v) => v.voiceURI === chosenURI) ?? null;
  const used = new Set<string>();
  const cast: Record<string, VoicePick> = {};
  for (const s of speakers) {
    const want = s.voice === "female" ? FEMALE : MALE;
    const other = s.voice === "female" ? MALE : FEMALE;
    const fitsChosen = chosen && !used.has(chosen.voiceURI) && (want.test(chosen.name) || !other.test(chosen.name));
    const voice =
      (fitsChosen ? chosen : null) ??
      pool.find((v) => !used.has(v.voiceURI) && want.test(v.name)) ??
      pool.find((v) => !used.has(v.voiceURI) && !other.test(v.name)) ??
      pool.find((v) => !used.has(v.voiceURI)) ??
      chosen ?? pool[0] ?? null;
    const shared = voice !== null && used.has(voice.voiceURI);
    if (voice) used.add(voice.voiceURI);
    cast[s.id] = { voice, pitch: shared || !voice ? (s.voice === "female" ? 1.25 : 0.7) : 1 };
  }
  return cast;
}

const NO_START = "The browser voice did not start. Check that your sound is on, or choose another voice in Settings.";

export interface SpokenLine {
  text: string;
  pick: VoicePick;
}

export interface Playback {
  stop: () => void;
}

/**
 * Speak lines in order from `from`. Pausing is done by stopping and starting again at the same
 * line, because speechSynthesis.pause() is broken on many phones.
 */
export function speakLines(
  lines: SpokenLine[],
  opts: { from?: number; rate: number; onLine: (index: number) => void; onDone: () => void; onError: (message: string) => void },
): Playback {
  const synth = window.speechSynthesis;
  let live = true;
  let timer = 0;
  // Chrome may drop an utterance that nothing refers to, and then onend never fires.
  let current: SpeechSynthesisUtterance | null = null;
  synth.cancel();

  const fail = (message: string) => {
    if (!live) return;
    live = false;
    window.clearTimeout(timer);
    synth.cancel();
    opts.onError(message);
  };
  const say = (i: number) => {
    if (!live) return;
    if (i >= lines.length) {
      live = false;
      opts.onDone();
      return;
    }
    const { text, pick } = lines[i];
    const u = new SpeechSynthesisUtterance(text);
    current = u;
    if (pick.voice) u.voice = pick.voice;
    u.lang = pick.voice?.lang ?? "en-GB";
    u.rate = opts.rate;
    u.pitch = pick.pitch;
    let moved = false;
    let begun = false;
    const asked = Date.now();
    const next = () => {
      if (moved || !live) return;
      moved = true;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => say(i + 1), 250);
    };
    u.onstart = () => {
      begun = true;
      window.clearTimeout(timer);
      // Longest believable time for this line; after that, move on instead of hanging.
      timer = window.setTimeout(() => {
        if (!moved && live) {
          synth.cancel();
          next();
        }
      }, 8000 + (text.split(/\s+/).length / (1.6 * opts.rate)) * 1000);
    };
    u.onend = () => {
      // Some browsers "finish" a line at once without a sound. That is a failure, not a played recording.
      if (!begun && Date.now() - asked < 200) fail(NO_START);
      else next();
    };
    u.onerror = (e) => {
      if (e.error === "canceled" || e.error === "interrupted") return;
      fail(e.error === "not-allowed" ? "The browser blocked the sound. Press play again." : "The browser voice stopped working. Press play to try again, or choose another voice in Settings.");
    };
    opts.onLine(i);
    timer = window.setTimeout(() => fail(NO_START), 7000);
    synth.speak(u);
  };
  // A short wait after cancel() stops Safari and Chrome from swallowing the first line.
  timer = window.setTimeout(() => say(opts.from ?? 0), 80);

  return {
    stop: () => {
      live = false;
      window.clearTimeout(timer);
      if (current) current.onend = null;
      synth.cancel();
    },
  };
}
