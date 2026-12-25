"use client";
import { useEffect, useRef, useState } from "react";
import { FLUENCY_CHECKLIST } from "@/content/speaking";
import { newId, recordWork, setState, useApp, useReady } from "@/lib/store";
import type { CueCard, SkillType, SpeakingSet } from "@/lib/types";
import { useRecorder } from "@/lib/useRecorder";
import { formatSeconds, formatWhen } from "./ui";

type Recorder = ReturnType<typeof useRecorder>;

function Takes({ rec }: { rec: Recorder }) {
  if (rec.takes.length === 0) return null;
  return (
    <div className="mt-4">
      <ul className="grid gap-3">
        {rec.takes.map((t) => (
          <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="min-w-28">Recording {t.id} <span className="text-dust tabular-nums">({formatSeconds(t.seconds)})</span></span>
            <audio controls src={t.url} aria-label={`Recording ${t.id}`} className="h-10 min-w-0 flex-1 basis-60" />
            <a className="link min-h-9 content-center text-sm" href={t.url} download={t.file}>Download</a>
            <button type="button" className="link min-h-9 text-sm" onClick={() => rec.remove(t.id)} aria-label={`Delete recording ${t.id}`}>Delete</button>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-dust">Recordings stay on this page only. They are gone when you leave, so download one to keep it.</p>
    </div>
  );
}

function RecordButton({ rec, label = "Record" }: { rec: Recorder; label?: string }) {
  return rec.status === "recording" ? (
    <button type="button" className="btn border-bad text-bad" onClick={rec.stop}>
      <span aria-hidden="true" className="size-3 rounded-sm bg-bad" />Stop recording <span className="tabular-nums">{formatSeconds(rec.seconds)}</span>
    </button>
  ) : (
    <button type="button" className="btn" disabled={rec.status === "asking"} onClick={() => void rec.start()}>
      <span aria-hidden="true" className="size-3 rounded-full bg-bad" />{rec.status === "asking" ? "Waiting for the microphone\u2026" : label}
    </button>
  );
}

const RecError = ({ rec }: { rec: Recorder }) => (rec.error ? <p role="alert" className="mt-3 max-w-[65ch] text-bad">{rec.error}</p> : null);

/** Part 1 and Part 3: questions one by one. */
export function QuestionSet({ set }: { set: SpeakingSet }) {
  const rec = useRecorder(set.id);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const q = set.questions[index];
  const shown = open === q.id;
  const go = (i: number) => {
    setIndex(i);
    setOpen(null);
  };
  return (
    <>
      <section className="panel p-5 sm:p-7" aria-labelledby="ask">
        <p className="text-dust">Question {index + 1} of {set.questions.length}</p>
        <h2 id="ask" aria-live="polite" className="mt-2 max-w-[40ch] text-2xl font-bold sm:text-3xl">{q.question}</h2>
        <p className="mt-3 max-w-[65ch] text-dust">Tip: {q.tip}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <RecordButton rec={rec} label="Record my answer" />
          <button type="button" className="btn" aria-expanded={shown} aria-controls="part-sample" onClick={() => setOpen(shown ? null : q.id)}>{shown ? "Hide sample" : "Show sample answer"}</button>
        </div>
        <RecError rec={rec} />
        <div id="part-sample" hidden={!shown} className="mt-5 border-l-4 border-yellow pl-4">
          <p className="text-sm text-dust">{set.persona}. An example to adapt: use your own facts.</p>
          <p className="passage mt-1 max-w-[65ch]" data-size="normal">{q.sample}</p>
        </div>
        <Takes rec={rec} />
        <div className="mt-6 flex gap-3 border-t border-line pt-5">
          <button type="button" className="btn" disabled={index === 0} onClick={() => go(index - 1)}>Previous</button>
          <button type="button" className="btn btn-primary" disabled={index === set.questions.length - 1} onClick={() => go(index + 1)}>Next question</button>
        </div>
      </section>
      <FluencyReview itemId={set.id} type={set.part === 1 ? "s-part1" : "s-part3"} />
    </>
  );
}

type Phase = "ready" | "prep" | "talk" | "done";
const PREP = 60;
const TALK = 120;

/** Part 2: one minute to prepare, up to two minutes to talk. */
export function CueCardPractice({ card }: { card: CueCard }) {
  const rec = useRecorder(card.id);
  const timersOn = useApp((s) => s.settings.timers);
  const [phase, setPhase] = useState<Phase>("ready");
  const [left, setLeft] = useState(PREP);
  const [record, setRecord] = useState(true);
  const [notes, setNotes] = useState("");
  const [open, setOpen] = useState(false);
  const deadline = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const { start, stop, status } = rec;

  const startTalk = async () => {
    // Ask for the microphone first, so the two minutes do not run while the question is on screen.
    if (record) await start();
    deadline.current = Date.now() + TALK * 1000;
    setLeft(TALK);
    setPhase("talk");
    box.current?.focus();
  };
  const talkRef = useRef(startTalk);
  useEffect(() => {
    talkRef.current = startTalk;
  });

  useEffect(() => {
    if (!timersOn || (phase !== "prep" && phase !== "talk")) return;
    const t = window.setInterval(() => {
      const s = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setLeft(s);
      if (s > 0) return;
      window.clearInterval(t);
      if (phase === "prep") void talkRef.current();
      else {
        stop();
        setPhase("done");
      }
    }, 200);
    return () => window.clearInterval(t);
  }, [phase, timersOn, stop]);

  const startPrep = () => {
    deadline.current = Date.now() + PREP * 1000;
    setLeft(PREP);
    setPhase("prep");
    box.current?.focus();
  };
  const finish = () => {
    stop();
    setPhase("done");
    box.current?.focus();
  };

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel p-5 sm:p-7" aria-labelledby="cue">
          <h2 id="cue" className="text-2xl font-bold">{card.task}</h2>
          <p className="mt-4">You should say:</p>
          <ul className="mt-2 grid list-disc gap-1.5 pl-6 text-lg">{card.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
        </section>
        <section aria-label="Practice" className="panel p-5 sm:p-7">
          <div ref={box} tabIndex={-1} className="outline-none">
            <p role="status" className="text-lg font-bold">
              {phase === "ready" ? "Ready when you are" : phase === "prep" ? (status === "asking" ? "Allow the microphone to begin" : "Prepare: make short notes") : phase === "talk" ? (status === "recording" ? "Speak now: recording" : "Speak now") : "Finished"}
            </p>
            {timersOn && ((phase === "prep" && status !== "asking") || phase === "talk") && (
              <p role="timer" aria-label={phase === "prep" ? "Preparation time left" : "Talking time left"} className="my-2 text-6xl font-bold tabular-nums">{formatSeconds(left)}</p>
            )}
            {phase === "talk" && timersOn && <p className="text-dust">{left > 60 ? "Keep going for at least one minute." : "One minute done. Finish your last point, or carry on to two minutes."}</p>}
          </div>
          {phase === "ready" && (
            <div className="mt-2">
              <p className="text-dust">{timersOn ? "You get 1 minute to prepare, then up to 2 minutes to talk. You can skip or stop at any time." : "Timers are off in Settings. Prepare and talk for as long as you like."}</p>
              <label className="mt-4 flex items-center gap-3">
                <input type="checkbox" checked={record} onChange={(e) => setRecord(e.target.checked)} />
                Record me when I start talking
              </label>
              <button type="button" className="btn btn-primary mt-4" onClick={startPrep}>Start preparing</button>
            </div>
          )}
          {phase === "prep" && (status === "asking"
            ? <button type="button" className="btn mt-2" onClick={stop}>Talk without recording</button>
            : <button type="button" className="btn btn-primary mt-2" onClick={() => void startTalk()}>{timersOn ? "Skip to talking" : "Start talking"}</button>)}
          {phase === "talk" && <button type="button" className="btn btn-primary mt-4" onClick={finish}>I have finished</button>}
          {phase === "done" && (
            <div className="mt-3">
              <p className="text-dust">{rec.takes.length ? "Listen to your recording, then use the fluency review below." : "Use the fluency review below while it is fresh."}</p>
              <button type="button" className="btn mt-3" onClick={() => setPhase("ready")}>Do it again</button>
            </div>
          )}
          <RecError rec={rec} />
          <label htmlFor="notes" className="mt-5 block font-semibold">Notes</label>
          <textarea id="notes" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Key words only, not full sentences" className="field mt-1 w-full" />
          <Takes rec={rec} />
        </section>
      </div>

      <section className="mt-10" aria-labelledby="cue-sample-h">
        <div className="flex flex-wrap items-center gap-4">
          <h2 id="cue-sample-h" className="text-xl font-bold">Sample talk</h2>
          <button type="button" className="btn" aria-expanded={open} aria-controls="cue-sample" onClick={() => setOpen(!open)}>{open ? "Hide sample" : "Show sample"}</button>
        </div>
        <div id="cue-sample" hidden={!open} className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="border-l-4 border-yellow pl-4">
            <p className="text-sm text-dust">{card.persona}. An example to adapt: change the people, places and details to your own.</p>
            <div className="passage mt-2" data-size="normal">{card.sample.map((p) => <p key={p} className="mb-4">{p}</p>)}</div>
          </div>
          <div>
            <h3 className="font-bold">Useful phrases</h3>
            <ul className="mt-1 mb-5 grid list-disc gap-1 pl-5">{card.usefulPhrases.map((p) => <li key={p}>{p}</li>)}</ul>
            <h3 className="font-bold">Short questions the examiner may add</h3>
            <ul className="mt-1 grid list-disc gap-1 pl-5">{card.followUps.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        </div>
      </section>
      <FluencyReview itemId={card.id} type="s-part2" />
    </>
  );
}

function FluencyReview({ itemId, type }: { itemId: string; type: SkillType }) {
  const [checked, setChecked] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const ready = useReady();
  const reviews = useApp((s) => s.speakingReviews);
  const past = ready ? reviews.filter((r) => r.itemId === itemId).sort((a, b) => b.at - a.at) : [];
  const save = () => {
    const at = Date.now();
    setState((s) => recordWork({
      ...s,
      speakingReviews: [...s.speakingReviews, { id: newId(), itemId, at, checked, note: note.trim() }],
      attempts: [...s.attempts, { id: newId(), module: "speaking", type, itemId, basis: "self", finishedAt: at, seconds: 0, score: checked.length, total: FLUENCY_CHECKLIST.length }],
    }, (t) => t.kind === "practice" && t.type === type));
    setSaved(true);
    setChecked([]);
    setNote("");
  };
  return (
    <section className="mt-10" aria-labelledby="fluency-h">
      <h2 id="fluency-h" className="text-xl font-bold">Fluency review</h2>
      <p className="mt-1 mb-4 max-w-[65ch] text-dust">Listen to yourself, then tick only what is true. This is your own judgement, not an exam score.</p>
      <ul className="grid gap-x-8 gap-y-3 md:grid-cols-2">
        {FLUENCY_CHECKLIST.map((c) => (
          <li key={c.id}>
            <label className="flex gap-3">
              <input type="checkbox" className="mt-1" checked={checked.includes(c.id)} onChange={(e) => {
                setSaved(false);
                setChecked(e.target.checked ? [...checked, c.id] : checked.filter((x) => x !== c.id));
              }} />
              <span><span className="font-semibold">{c.label}</span><span className="block text-sm text-dust">{c.help}</span></span>
            </label>
          </li>
        ))}
      </ul>
      <label htmlFor="fnote" className="mt-5 block font-semibold">One thing to do better next time (optional)</label>
      <input id="fnote" value={note} onChange={(e) => setNote(e.target.value)} className="field mt-1 w-full max-w-xl" />
      <div className="mt-4">
        <button type="button" className="btn btn-primary" disabled={checked.length === 0 && !note.trim()} onClick={save}>Save review</button>
        <p role="status" className="mt-2 text-good">{saved ? "Saved to your progress." : ""}</p>
      </div>
      {past.length > 0 && (
        <div className="mt-6">
          <h3 className="font-bold">Earlier reviews</h3>
          <ul className="mt-1 grid gap-1 text-dust">
            {past.slice(0, 5).map((r) => <li key={r.id}>{formatWhen(r.at)}: {r.checked.length} of {FLUENCY_CHECKLIST.length}{r.note && <> &ndash; {r.note}</>}</li>)}
          </ul>
        </div>
      )}
    </section>
  );
}
