"use client";
import { useEffect, useRef, useState } from "react";
import type { SpellingWord } from "@/content/listening";
import { normaliseAnswer } from "@/lib/marking";
import { castVoices, englishVoices, speakLines, speechSupported, useVoices, type Playback } from "@/lib/speech";
import { setState, touchDay, useApp, useReady } from "@/lib/store";
import { Loading } from "./ui";

export function SpellingPractice({ words }: { words: SpellingWord[] }) {
  const ready = useReady();
  return ready ? <Practice words={words} /> : <Loading />;
}

const missed = (s?: { right: number; wrong: number }) => (s ? s.wrong > s.right : false);

function Practice({ words }: { words: SpellingWord[] }) {
  const stats = useApp((s) => s.spelling);
  const settings = useApp((s) => s.settings);
  const voices = useVoices();
  const groups = [...new Set(words.map((w) => w.group))];
  const [group, setGroup] = useState(groups[0]);
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [result, setResult] = useState<"right" | "wrong" | null>(null);
  const [error, setError] = useState<string | null>(null);
  // The word list is fixed when a group is chosen, so an answer never changes the order under you.
  const [queue, setQueue] = useState(() => words.filter((w) => w.group === groups[0]));
  const input = useRef<HTMLInputElement>(null);
  const playback = useRef<Playback | null>(null);
  useEffect(() => () => playback.current?.stop(), []);

  const word = queue[index];
  const missedWords = words.filter((w) => missed(stats[w.id]));
  const canSpeak = speechSupported() && englishVoices(voices).length > 0;

  const choose = (g: string) => {
    setGroup(g);
    setQueue(g === "missed" ? missedWords : words.filter((w) => w.group === g));
    setIndex(0);
    setText("");
    setResult(null);
  };
  const hear = (w: SpellingWord, slow = false) => {
    setError(null);
    playback.current?.stop();
    const pick = castVoices([{ id: "x", name: "", voice: "female" }], voices, settings.voiceURI).x;
    playback.current = speakLines([{ text: w.word, pick }], { rate: slow ? 0.6 : settings.rate, onLine: () => {}, onDone: () => {}, onError: setError });
    input.current?.focus();
  };
  const next = () => {
    const w = queue[index + 1];
    setIndex(index + 1);
    setText("");
    setResult(null);
    if (w && canSpeak) hear(w);
    input.current?.focus();
  };
  const check = () => {
    if (!text.trim()) return;
    const ok = normaliseAnswer(text) === normaliseAnswer(word.word);
    setResult(ok ? "right" : "wrong");
    setState((s) => {
      const old = s.spelling[word.id] ?? { right: 0, wrong: 0 };
      return touchDay({ ...s, spelling: { ...s.spelling, [word.id]: { right: old.right + (ok ? 1 : 0), wrong: old.wrong + (ok ? 0 : 1) } } });
    });
  };

  return (
    <>
      <label htmlFor="group" className="block font-semibold">Word group</label>
      <select id="group" className="field mt-1 mb-6 max-w-full" value={group} onChange={(e) => choose(e.target.value)}>
        {groups.map((g) => <option key={g} value={g}>{g} ({words.filter((w) => w.group === g).length})</option>)}
        <option value="missed" disabled={missedWords.length === 0}>Words I missed ({missedWords.length})</option>
      </select>

      {word ? (
        <form className="panel max-w-2xl p-5 sm:p-7" onSubmit={(e) => {
          e.preventDefault();
          if (result) next();
          else check();
        }}>
          <p className="text-dust">Word {index + 1} of {queue.length}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" className="btn" disabled={!canSpeak} onClick={() => hear(word)}>Hear the word</button>
            <button type="button" className="btn" disabled={!canSpeak} onClick={() => hear(word, true)}>Hear it slowly</button>
          </div>
          {!canSpeak && <p className="mt-2 text-dust">This browser has no English voice, so use the meaning below.</p>}
          {error && <p role="alert" className="mt-2 text-bad">{error}</p>}
          <p className="mt-4">Meaning: {word.hint}</p>
          <label htmlFor="spell" className="mt-4 block font-semibold">Type the word</label>
          <input ref={input} id="spell" className="field mt-1 w-full max-w-sm" value={text} readOnly={result !== null} onChange={(e) => setText(e.target.value)} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} />
          <div role="status" className="mt-3 min-h-7">
            {result === "right" && <p className="font-bold text-good">Correct: {word.word}</p>}
            {result === "wrong" && <p><strong className="text-bad">Not correct.</strong> The spelling is <strong className="text-xl tracking-wide">{word.word}</strong></p>}
          </div>
          <button className="btn btn-primary mt-2" disabled={!result && !text.trim()}>{result ? "Next word" : "Check"}</button>
        </form>
      ) : (
        <div className="panel max-w-2xl p-6" role="status">
          <h2 className="text-xl font-bold">You finished this group</h2>
          <p className="mt-1 text-dust">{missedWords.length === 0 ? "You have no missed words." : `${missedWords.length} words are on your missed list.`}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={() => choose(group)}>Go again</button>
            {missedWords.length > 0 && <button type="button" className="btn" onClick={() => choose("missed")}>Practise missed words</button>}
          </div>
        </div>
      )}
    </>
  );
}
