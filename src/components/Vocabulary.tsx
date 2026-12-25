"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { grade, reviewQueue } from "@/lib/leitner";
import { castVoices, englishVoices, speakLines, speechSupported, useVoices, type Playback } from "@/lib/speech";
import { getState, recordWork, setState, touchDay, useApp, useReady, useToday } from "@/lib/store";
import type { VocabTopic, VocabWord } from "@/lib/types";
import { Loading, Meter } from "./ui";

const SESSION = 12;

function useSpeak() {
  const voices = useVoices();
  const settings = useApp((s) => s.settings);
  const playback = useRef<Playback | null>(null);
  useEffect(() => () => playback.current?.stop(), []);
  const [error, setError] = useState<{ text: string; message: string } | null>(null);
  const can = speechSupported() && englishVoices(voices).length > 0;
  const speak = (text: string) => {
    playback.current?.stop();
    setError(null);
    const pick = castVoices([{ id: "x", name: "", voice: "female" }], voices, settings.voiceURI).x;
    playback.current = speakLines([{ text, pick }], { rate: settings.rate, onLine: () => {}, onDone: () => {}, onError: (message) => setError({ text, message }) });
  };
  return { can, speak, error };
}

export function VocabHome({ topics }: { topics: { id: string; title: string; ids: string[] }[] }) {
  const today = useToday();
  const cards = useApp((s) => s.vocab);
  if (!today) return <Loading />;
  const all = topics.flatMap((t) => t.ids);
  const due = all.filter((id) => cards[id] && cards[id].due <= today).length;
  const seen = all.filter((id) => cards[id]).length;
  return (
    <>
      <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href="/vocabulary/review" className="btn btn-primary">{due > 0 ? `Review ${due} due ${due === 1 ? "word" : "words"}` : seen < all.length ? "Learn new words" : "Open review"}</Link>
        <p className="text-dust">{seen} of {all.length} words started. Words you miss come back the same day. Words you know come back after 2, 4, 8, then 16 days.</p>
      </div>
      <ul className="grid gap-x-10 border-t border-line md:grid-cols-2">
        {topics.map((t) => {
          const strong = t.ids.filter((id) => (cards[id]?.box ?? 0) >= 3).length;
          return (
            <li key={t.id} className="border-b border-line">
              <Link href={`/vocabulary/${t.id}`} className="group block px-2 py-3 hover:bg-panel">
                <span className="font-semibold group-hover:text-yellow">{t.title}</span>
                <span className="block text-sm text-dust">{strong} of {t.ids.length} remembered at least twice</span>
                <Meter value={strong / t.ids.length} label={`${t.title} remembered`} />
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function WordList({ words }: { words: VocabWord[] }) {
  const { can, speak, error } = useSpeak();
  const [hide, setHide] = useState(false);
  return (
    <>
      <label className="mb-4 flex min-h-11 items-center gap-3">
        <input type="checkbox" checked={hide} onChange={(e) => setHide(e.target.checked)} />
        Hide the meanings, so I can test myself
      </label>
      <dl className="border-t border-line">
        {words.map((w) => (
          <div key={w.id} className="grid gap-x-8 gap-y-1 border-b border-line px-2 py-4 md:grid-cols-[16rem_1fr]">
            <dt>
              <strong className="text-lg">{w.term}</strong> <span className="text-sm text-dust">{w.pos}</span>
              {can && <button type="button" className="link block min-h-9 text-sm" onClick={() => speak(w.term)} aria-label={`Hear ${w.term}`}>Hear it</button>}
              {error?.text === w.term && <p role="alert" className="text-sm text-bad">{error.message}</p>}
            </dt>
            <dd>
              {hide ? (
                <details><summary className="min-h-9 py-1 text-dust underline underline-offset-4">Show meaning</summary><Meaning word={w} /></details>
              ) : <Meaning word={w} />}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function Meaning({ word }: { word: VocabWord }) {
  return (
    <>
      <p>{word.meaning}</p>
      <p lang="bn" className="text-lg text-yellow">{word.bangla}</p>
      <p className="text-dust">{word.example}</p>
    </>
  );
}

export function Review({ topics }: { topics: VocabTopic[] }) {
  const today = useToday();
  const ready = useReady();
  if (!ready || !today) return <Loading />;
  return <Suspense fallback={<Loading />}><ReviewInner topics={topics} today={today} /></Suspense>;
}

function ReviewInner({ topics, today }: { topics: VocabTopic[]; today: string }) {
  const asked = useSearchParams().get("topic");
  const topic = topics.find((t) => t.id === asked);
  const words = topic ? topic.words : topics.flatMap((t) => t.words);
  const [round, setRound] = useState(0);
  return <Session key={`${topic?.id ?? "all"}:${round}`} words={words} title={topic?.title ?? "All topics"} today={today} onAgain={() => setRound(round + 1)} />;
}

function Session({ words, title, today, onAgain }: { words: VocabWord[]; title: string; today: string; onAgain: () => void }) {
  const [queue, setQueue] = useState(() => reviewQueue(words, getState().vocab, today, SESSION));
  const [first] = useState(queue.length);
  const [shown, setShown] = useState(false);
  const [fromBangla, setFromBangla] = useState(false);
  const [knewCount, setKnew] = useState(0);
  const { can, speak, error } = useSpeak();
  const word = queue[0];
  const heading = useRef<HTMLHeadingElement>(null);

  const answer = useCallback((knew: boolean) => {
    if (!word) return;
    const last = knew && queue.length === 1;
    setState((s) => {
      const next = touchDay({ ...s, vocab: { ...s.vocab, [word.id]: grade(s.vocab[word.id], knew, today) } });
      return last ? recordWork(next, (t) => t.kind === "vocabulary") : next;
    });
    if (knew) setKnew((n) => n + 1);
    // A missed word goes to the back of this session.
    setQueue(knew ? queue.slice(1) : [...queue.slice(1), word]);
    setShown(false);
    heading.current?.focus();
  }, [word, queue, today]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
      const onControl = (e.target as HTMLElement).closest("button, a, input, summary");
      if (e.key === " " && !onControl && !shown && word) {
        e.preventDefault();
        setShown(true);
      } else if (shown && e.key === "1") answer(false);
      else if (shown && e.key === "2") answer(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shown, word, answer]);

  if (!word) {
    return (
      <div className="panel max-w-2xl p-6" role="status">
        <h2 className="text-2xl font-bold">{first === 0 ? "Nothing is due" : "Session finished"}</h2>
        <p className="mt-2 text-dust">{first === 0 ? `Every word in ${title} is resting until its next review day.` : `You went through ${first} ${first === 1 ? "word" : "words"}. Missed words come back sooner.`}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {first > 0 && <button type="button" className="btn btn-primary" onClick={onAgain}>Another session</button>}
          <Link className="btn" href="/vocabulary">All topics</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="max-w-2xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-dust">{title}: {knewCount} of {first} done</p>
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={fromBangla} onChange={(e) => { setFromBangla(e.target.checked); setShown(false); }} />Show Bangla first</label>
      </div>
      <div className="panel min-h-72 p-6 sm:p-8">
        <h2 ref={heading} tabIndex={-1} className="text-4xl font-bold outline-none" lang={fromBangla ? "bn" : undefined}>{fromBangla ? word.bangla : word.term}</h2>
        {!fromBangla && <p className="mt-1 text-dust">{word.pos}</p>}
        <div aria-live="polite">
          {shown && (
            <div className="mt-5 text-lg">
              {fromBangla ? <p className="text-2xl font-bold">{word.term}</p> : <p lang="bn" className="text-2xl text-yellow">{word.bangla}</p>}
              <p className="mt-2">{word.meaning}</p>
              <p className="mt-2 text-dust">{word.example}</p>
            </div>
          )}
        </div>
        {can && (shown || !fromBangla) && <button type="button" className="link mt-3 min-h-9 text-sm" onClick={() => speak(word.term)}>Hear it</button>}
        {error?.text === word.term && <p role="alert" className="text-sm text-bad">{error.message}</p>}
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        {shown ? (
          <>
            <button type="button" className="btn flex-1" onClick={() => answer(false)}>Not yet</button>
            <button type="button" className="btn btn-primary flex-1" onClick={() => answer(true)}>I knew it</button>
          </>
        ) : (
          <button type="button" className="btn btn-primary flex-1" onClick={() => setShown(true)}>Show the answer</button>
        )}
      </div>
      <p className="mt-3 hidden text-sm text-dust sm:block">Keys: Space shows the answer, 1 is not yet, 2 is I knew it.</p>
    </div>
  );
}
