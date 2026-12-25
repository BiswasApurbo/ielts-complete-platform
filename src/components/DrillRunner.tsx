"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { markDrill, maxMarks, type Answers } from "@/lib/marking";
import { sentenceNumber } from "@/lib/textMarks";
import { getState, newId, saveAttempts, setState, useApp, useReady } from "@/lib/store";
import { useStopwatch } from "@/lib/useStopwatch";
import type { Attempt, Drill, Question, QuestionResult, TextMark } from "@/lib/types";
import { fieldId, Questions } from "./Questions";
import { TextPanel, type TextBlock } from "./TextPanel";
import { formatSeconds, formatWhen, Loading } from "./ui";

export interface RunnerProps {
  /** One drill, or all drills of a passage / recording. */
  drills: Drill[];
  blocks: TextBlock[];
  sourceTitle: string;
  sourceSubtitle?: string;
  /** Key for unfinished work. */
  draftKey: string;
  /** Suggested time. Reaching it never stops the drill. */
  minutes: number;
  fullSet?: boolean;
  /** Listening: shown in place of the text until the answers are in. */
  audio?: (ctx: { submitted: boolean; readTranscript: () => void }) => React.ReactNode;
  next?: { href: string; label: string } | null;
}

export function DrillRunner(props: RunnerProps) {
  const ready = useReady();
  if (!ready) return <Loading />;
  return (
    <Suspense fallback={<Loading />}>
      <Runner {...props} />
    </Suspense>
  );
}

function Runner(props: RunnerProps) {
  const wanted = useSearchParams().get("attempt");
  const [run, setRun] = useState(0);
  const past = useMemo(
    () => (wanted ? getState().attempts.find((a) => a.id === wanted && props.drills.some((d) => d.id === a.itemId)) : undefined),
    [wanted, props.drills],
  );
  // A new key gives a clean attempt: no old answers, marks or time.
  return <Attempted key={`${wanted ?? ""}:${run}`} {...props} past={past} onRetry={() => setRun(run + 1)} />;
}

function Attempted({ drills, blocks, sourceTitle, sourceSubtitle, draftKey, minutes, fullSet, audio, next, past, onRetry }: RunnerProps & { past?: Attempt; onRetry: () => void }) {
  const draft = useState(() => (past ? undefined : getState().drafts[draftKey]))[0];
  const timersOn = useApp((s) => s.settings.timers);
  const [answers, setAnswers] = useState<Answers>(() =>
    past ? Object.fromEntries((past.results ?? []).map((r) => [r.questionId, r.given])) : (draft?.answers ?? {}),
  );
  const [marks, setMarks] = useState<TextMark[]>(past?.marks ?? draft?.marks ?? []);
  const [results, setResults] = useState<Record<string, QuestionResult> | null>(() =>
    past ? Object.fromEntries((past.results ?? []).map((r) => [r.questionId, r])) : null,
  );
  const [timing, setTiming] = useState(timersOn);
  const [confirming, setConfirming] = useState(false);
  const [evidence, setEvidence] = useState<{ ref: string; quote: string; nonce: number } | null>(null);
  const [pane, setPane] = useState<"text" | "questions">(audio ? "questions" : "text");
  const [withoutAudio, setWithoutAudio] = useState(past?.withoutAudio ?? false);
  const scoreRef = useRef<HTMLDivElement>(null);
  const submitted = results !== null;
  const { seconds } = useStopwatch(past?.seconds ?? draft?.seconds ?? 0, timing && timersOn && !submitted);

  // Save unfinished work shortly after each change, and at once when the page goes away.
  const live = useRef({ answers, marks, seconds, dirty: false });
  useEffect(() => {
    const dirty = !submitted && (Object.keys(answers).length > 0 || marks.length > 0 || draft !== undefined);
    live.current = { answers, marks, seconds, dirty };
  });
  useEffect(() => {
    const save = () => {
      const { answers, marks, seconds, dirty } = live.current;
      if (dirty) setState((s) => ({ ...s, drafts: { ...s.drafts, [draftKey]: { answers, marks, seconds, updatedAt: Date.now() } } }));
    };
    const t = window.setInterval(save, 5000);
    const onHide = () => document.visibilityState === "hidden" && save();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", save);
    return () => {
      window.clearInterval(t);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", save);
      save();
    };
  }, [draftKey]);
  useEffect(() => {
    if (submitted || !live.current.dirty) return;
    const t = window.setTimeout(() => {
      const { answers, marks, seconds } = live.current;
      setState((s) => ({ ...s, drafts: { ...s.drafts, [draftKey]: { answers, marks, seconds, updatedAt: Date.now() } } }));
    }, 400);
    return () => window.clearTimeout(t);
  }, [answers, marks, submitted, draftKey]);

  const questions = drills.flatMap((d) => d.questions);
  const blanks = questions.filter((q) => (answers[q.id] ?? []).length < (q.choose ?? 1) || !(answers[q.id]?.[0] ?? "").trim());
  const firsts = drills.map((_, i) => 1 + drills.slice(0, i).reduce((n, d) => n + d.questions.length, 0));
  const list = results ? Object.values(results) : [];
  const score = list.reduce((n, r) => n + r.marks, 0);
  const total = questions.reduce((n, q) => n + maxMarks(q), 0);

  const submit = () => {
    if (blanks.length > 0 && !confirming) {
      setConfirming(true);
      return;
    }
    const finishedAt = Date.now();
    const scored = drills.map((d) => ({ d, s: markDrill(d, answers) }));
    const attempts: Attempt[] = scored.map(({ d, s }) => ({
      id: newId(), module: d.module, type: d.type, itemId: d.id, basis: "marked", finishedAt,
      seconds: Math.round((seconds * d.questions.length) / questions.length), score: s.score, total: s.total, results: s.results,
      ...(marks.length ? { marks } : {}),
      ...(withoutAudio ? { withoutAudio: true } : {}),
    }));
    live.current.dirty = false;
    saveAttempts(attempts, { draftKey, fullSet });
    setResults(Object.fromEntries(scored.flatMap(({ s }) => s.results.map((r) => [r.questionId, r]))));
    setConfirming(false);
    setPane("questions");
    requestAnimationFrame(() => {
      scoreRef.current?.scrollIntoView({ block: "center" });
      scoreRef.current?.focus({ preventScroll: true });
    });
  };

  const where = (q: Question) => {
    const i = blocks.findIndex((b) => b.ref === q.evidence.ref);
    const s = sentenceNumber(blocks[i].text, q.evidence.quote);
    return audio ? `line ${i + 1}, ${blocks[i].label}` : `paragraph ${blocks[i].label}, ${s}`;
  };
  const showEvidence = (q: Question) => {
    setPane("text");
    setEvidence((e) => ({ ...q.evidence, nonce: (e?.nonce ?? 0) + 1 }));
  };

  const showText = !audio || submitted || withoutAudio;
  const textName = audio ? "Transcript" : "Passage";

  return (
    <div>
      {past && <p className="mb-4 text-dust">You are looking at your attempt from {formatWhen(past.finishedAt)}.</p>}
      {!past && draft && !submitted && (
        <p className="mb-4 text-dust">
          Your unfinished work was kept.{" "}
          <button type="button" className="link" onClick={() => {
            live.current.dirty = false;
            setState((s) => {
              const drafts = { ...s.drafts };
              delete drafts[draftKey];
              return { ...s, drafts };
            });
            onRetry();
          }}>
            Start again from empty
          </button>
        </p>
      )}
      {audio?.({ submitted, readTranscript: () => { setWithoutAudio(true); setPane("text"); } })}

      {showText && (
        <div role="group" aria-label="Choose what to show" className="sticky top-[4rem] z-20 -mx-4 mb-4 grid grid-cols-2 gap-2 border-b border-line bg-board px-4 py-2 lg:hidden">
          <button type="button" className="btn" aria-pressed={pane === "text"} onClick={() => setPane("text")}>{textName}</button>
          <button type="button" className="btn" aria-pressed={pane === "questions"} onClick={() => setPane("questions")}>Questions</button>
        </div>
      )}

      <div className={showText ? "grid items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]" : "max-w-4xl"}>
        {showText && (
          <article className={`panel min-w-0 lg:sticky lg:top-4 lg:block lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto ${pane === "text" ? "" : "hidden"}`} aria-label={textName}>
            <header className="px-4 pt-5 sm:px-6">
              <h2 className="text-2xl font-bold">{sourceTitle}</h2>
              {sourceSubtitle && <p className="mt-1 text-dust">{sourceSubtitle}</p>}
            </header>
            <TextPanel blocks={blocks} marks={marks} onMarks={submitted ? undefined : setMarks} evidence={evidence} heading={textName} serif={!audio} />
          </article>
        )}
        <form
          className={`min-w-0 lg:block ${!showText || pane === "questions" ? "" : "hidden"}`}
          onSubmit={(e) => {
            e.preventDefault();
            if (!submitted) submit();
          }}
        >
          {submitted && (
            <div ref={scoreRef} tabIndex={-1} className="panel mb-6 p-5 outline-none" role="status">
              <p className="text-3xl font-bold tabular-nums">
                {score} <span className="text-lg font-normal text-dust">out of {total}</span>
              </p>
              <p className="mt-1 text-dust">
                {seconds > 0 ? `Time: ${formatSeconds(seconds)}. ` : ""}
                {withoutAudio ? "You read the transcript, so this is not counted in your listening scores. " : ""}
                {score === total ? "Every answer is right." : "Read the proof for each wrong answer before you try again."}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {past ? (
                  <Link className="btn btn-primary" href="?">New attempt</Link>
                ) : (
                  <button type="button" className="btn btn-primary" onClick={() => { onRetry(); window.scrollTo({ top: 0 }); }}>Try again</button>
                )}
                {next && <Link className="btn" href={next.href}>{next.label}</Link>}
              </div>
            </div>
          )}
          {!submitted && timersOn && (
            <div className="mb-5 flex flex-wrap items-center gap-3 text-dust">
              <span role="timer" aria-label="Time used" className="text-lg text-chalk tabular-nums">{formatSeconds(seconds)}</span>
              <span>{seconds >= minutes * 60 ? `Past the suggested ${minutes} minutes. Take the time you need.` : `Suggested: ${minutes} minutes`}</span>
              <button type="button" className="btn btn-small" aria-pressed={!timing} onClick={() => setTiming(!timing)}>
                {timing ? "Pause timer" : "Start timer"}
              </button>
            </div>
          )}
          {drills.map((d, i) => (
            <Questions
              key={d.id}
              drill={d}
              first={firsts[i]}
              answers={answers}
              onAnswer={(id, v) => {
                setConfirming(false);
                setAnswers((a) => ({ ...a, [id]: v }));
              }}
              results={results}
              onEvidence={showEvidence}
              where={where}
              evidenceLabel={audio ? "Show in transcript" : "Show in passage"}
            />
          ))}
          {!submitted && (
            <div className="mt-8 border-t border-line pt-5">
              {confirming && (
                <p role="alert" className="mb-3">
                  {blanks.length === 1 ? "1 question is" : `${blanks.length} questions are`} not finished.{" "}
                  <a className="link" href={`#${fieldId(blanks[0].id)}`} onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(fieldId(blanks[0].id))?.focus();
                  }}>
                    Go to the first one
                  </a>
                  , or press the button again to submit. The exam takes no marks away for a wrong guess.
                </p>
              )}
              <button className="btn btn-primary w-full sm:w-auto">{confirming ? "Submit anyway" : "Check my answers"}</button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
