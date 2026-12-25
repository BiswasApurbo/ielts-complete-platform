"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { checklistFor, COPY_RUN, essayHints, type EssayHints } from "@/lib/essayCheck";
import { getState, newId, recordWork, setState, useApp, useReady } from "@/lib/store";
import type { SkillType, WritingTask } from "@/lib/types";
import { useStopwatch } from "@/lib/useStopwatch";
import { formatSeconds, formatWhen, Loading } from "./ui";

export function WritingDesk({ task }: { task: WritingTask }) {
  const ready = useReady();
  if (!ready) return <Loading />;
  return (
    <Suspense fallback={<Loading />}>
      <Desk task={task} />
    </Suspense>
  );
}

function Desk({ task }: { task: WritingTask }) {
  const wanted = useSearchParams().get("essay");
  const [run, setRun] = useState(0);
  return <Editor key={`${wanted ?? ""}:${run}`} task={task} essayId={wanted} onReset={() => setRun(run + 1)} />;
}

function hintFor(id: string, h: EssayHints, task: 1 | 2): { ok: boolean; text: string } | null {
  switch (id) {
    case "paraphrase":
      if (h.copied) return { ok: false, text: `Your first paragraph copies ${h.copied.length} words in a row from the question: \u201c${h.copied.text}\u201d.` };
      if (h.announces) return { ok: false, text: "You announce the essay (\u201cThis essay will\u2026\u201d, \u201cI will discuss\u2026\u201d). Give your answer directly instead." };
      return { ok: true, text: `No phrase of ${COPY_RUN} or more copied words found.` };
    case "overview":
      return h.hasOverview ? { ok: true, text: "An overview signal such as \u201cOverall\u201d was found." } : { ok: false, text: "No overview signal found. Many writers start this paragraph with \u201cOverall,\u201d." };
    case "paragraphs":
      return { ok: h.goodParagraphs, text: `${h.paragraphCount} ${h.paragraphCount === 1 ? "paragraph" : "paragraphs"} now. ${task === 1 ? "3 or 4" : "4 or 5"} is usual. Press Enter to start a new one.` };
    case "words":
      return { ok: h.enoughWords, text: `${h.words} words now.` };
    default:
      return null;
  }
}

function Editor({ task, essayId, onReset }: { task: WritingTask; essayId: string | null; onReset: () => void }) {
  const [start] = useState(() => {
    const s = getState();
    return s.essays.find((e) => e.id === essayId && e.taskId === task.id) ?? s.essayDrafts[task.id];
  });
  const timersOn = useApp((s) => s.settings.timers);
  const essays = useApp((s) => s.essays);
  const [text, setText] = useState(start?.text ?? "");
  const [checked, setChecked] = useState<string[]>(start?.checklist ?? []);
  const [timing, setTiming] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const { seconds } = useStopwatch(start?.seconds ?? 0, timing && timersOn);
  const hints = essayHints(text, task.prompt, task.task);
  const items = checklistFor(task.task);
  const mine = essays.filter((e) => e.taskId === task.id).sort((a, b) => b.savedAt - a.savedAt);

  const live = useRef({ text, seconds, checklist: checked, changed: false });
  useEffect(() => {
    Object.assign(live.current, { text, seconds, checklist: checked });
  });
  useEffect(() => {
    const save = () => {
      const { changed, ...draft } = live.current;
      if (!changed) return;
      live.current.changed = false;
      setState((s) => ({ ...s, essayDrafts: { ...s.essayDrafts, [task.id]: draft } }));
    };
    const t = window.setInterval(save, 1000);
    const hide = () => document.visibilityState === "hidden" && save();
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", save);
    return () => {
      window.clearInterval(t);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", save);
      save();
    };
  }, [task.id]);

  const change = () => {
    live.current.changed = true;
    setSaved(null);
  };

  const saveEssay = (now: number) => {
    const type = `w${task.task}-${task.kind}` as SkillType;
    live.current.changed = false;
    setTiming(false);
    setState((s) => {
      const base = {
        ...s,
        essays: [...s.essays, { id: newId(), taskId: task.id, text, words: hints.words, savedAt: now, seconds, checklist: checked }],
        essayDrafts: { ...s.essayDrafts, [task.id]: { text, seconds, checklist: checked } },
        // A saved essay with an empty checklist is not a score of zero: it has no score.
        attempts: checked.length === 0 ? s.attempts : [...s.attempts, {
          id: newId(), module: "writing" as const, type, itemId: task.id, basis: "self" as const,
          finishedAt: now, seconds, score: checked.length, total: items.length,
        }],
      };
      return recordWork(base, (t) => t.kind === "practice" && t.type === type);
    });
    setSaved(checked.length === 0
      ? "Saved. Tick the checklist and save again if you want this essay in your progress charts."
      : `Saved with ${checked.length} of ${items.length} checks.`);
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div>
        <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2">
          <label htmlFor="essay" className="text-xl font-bold">Your answer</label>
          {timersOn && (
            <span className="ml-auto flex items-center gap-3">
              <span role="timer" aria-label="Time used" className="tabular-nums">{formatSeconds(seconds)}</span>
              <button type="button" className="btn btn-small" onClick={() => setTiming(!timing)}>{timing ? "Pause timer" : seconds > 0 ? "Continue timer" : `Start timer (${task.minutes} min goal)`}</button>
            </span>
          )}
        </div>
        <textarea
          id="essay"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            change();
          }}
          rows={18}
          aria-describedby="essay-count"
          placeholder="Write here. Leave an empty line between paragraphs."
          className="field block w-full resize-y font-serif text-lg leading-relaxed"
        />
        <p id="essay-count" className="mt-2">
          <strong className={`tabular-nums ${hints.enoughWords ? "text-good" : ""}`}>{hints.words}</strong> words
          <span className="text-dust">
            {hints.enoughWords ? `, at least ${task.minWords} reached` : `, ${task.minWords - hints.words} more to reach ${task.minWords}`}
            {timersOn && seconds >= task.minutes * 60 ? `. Past the ${task.minutes}-minute goal: finish your sentence and check your work.` : "."}
          </span>
        </p>
        <p className="mt-1 text-sm text-dust">Your draft is kept in this browser while you type.</p>
      </div>

      <section aria-labelledby="check-h">
        <h2 id="check-h" className="text-xl font-bold">Self-check</h2>
        <p className="mt-1 mb-3 text-dust">Read your answer, then tick what is true. The notes in small text are simple automatic hints, not a grade.</p>
        <ul className="grid gap-3">
          {items.map((c) => {
            const hint = text.trim() ? hintFor(c.id, hints, task.task) : null;
            return (
              <li key={c.id}>
                <label className="flex gap-3">
                  <input type="checkbox" className="mt-1" checked={checked.includes(c.id)} aria-describedby={`c-${c.id}`} onChange={(e) => {
                    setChecked(e.target.checked ? [...checked, c.id] : checked.filter((x) => x !== c.id));
                    change();
                  }} />
                  <span className="font-semibold">{c.label}</span>
                </label>
                <div id={`c-${c.id}`} className="ml-8 text-sm text-dust">
                  <p>{c.help}</p>
                  {hint && <p className={hint.ok ? "text-good" : "text-bad"}><span aria-hidden="true">{hint.ok ? "\u2713" : "!"}</span> {hint.text}</p>}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" disabled={!text.trim()} onClick={() => saveEssay(Date.now())}>Save essay</button>
          <button type="button" className="btn" disabled={!text && checked.length === 0} onClick={() => setAsking(true)}>Clear and start again</button>
        </div>
        {asking && (
          <div role="alert" className="mt-3 rounded-md border border-edge p-3">
            <p>Clear the editor? Essays you have saved stay in your history.</p>
            <div className="mt-2 flex gap-3">
              <button type="button" className="btn btn-small" onClick={() => {
                live.current.changed = false;
                setState((s) => {
                  const essayDrafts = { ...s.essayDrafts };
                  delete essayDrafts[task.id];
                  return { ...s, essayDrafts };
                });
                if (essayId) window.history.replaceState(null, "", window.location.pathname);
                onReset();
              }}>Clear it</button>
              <button type="button" className="btn btn-small" onClick={() => setAsking(false)}>Keep it</button>
            </div>
          </div>
        )}
        <p role="status" className="mt-3 text-good">{saved}</p>
        {mine.length > 0 && (
          <div className="mt-5">
            <h3 className="font-bold">Saved versions</h3>
            <ul className="mt-1">
              {mine.slice(0, 5).map((e) => (
                <li key={e.id}><Link className="link inline-flex min-h-9 items-center" href={`/writing/history?essay=${e.id}`}>{formatWhen(e.savedAt)}, {e.words} words</Link></li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
