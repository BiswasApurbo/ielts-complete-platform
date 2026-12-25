"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { castVoices, englishVoices, speakLines, speechSupported, useVoices, type Playback, type SpokenLine } from "@/lib/speech";
import { useApp } from "@/lib/store";
import type { ListeningScript, ScriptSegment } from "@/lib/types";

type Status = "idle" | "playing" | "paused" | "done";

/** Reads a script aloud, one segment at a time. It never shows the words. */
export function AudioPlayer({ script, segments, submitted, onTranscript }: {
  script: ListeningScript;
  segments: ScriptSegment[];
  submitted: boolean;
  /** Offered only when this browser cannot speak. */
  onTranscript: () => void;
}) {
  const settings = useApp((s) => s.settings);
  const voices = useVoices();
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [line, setLine] = useState(0);
  const [finished, setFinished] = useState<Set<number>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [waited, setWaited] = useState(false);
  const playback = useRef<Playback | null>(null);
  const supported = speechSupported();

  useEffect(() => {
    const t = window.setTimeout(() => setWaited(true), 3000);
    return () => {
      window.clearTimeout(t);
      playback.current?.stop();
    };
  }, []);

  const cast = useMemo(
    () => castVoices([...script.speakers, { id: "_narrator", name: "Narrator", voice: "female" }], voices, settings.voiceURI),
    [script, voices, settings.voiceURI],
  );
  const linesOf = (i: number): SpokenLine[] => [
    { text: segments[i].announce, pick: cast._narrator },
    ...segments[i].lines.map((l) => ({ text: l.text, pick: cast[l.speaker] })),
  ];

  const play = (segment: number, from: number) => {
    playback.current?.stop();
    setError(null);
    setActive(segment);
    setLine(from);
    setStatus("playing");
    playback.current = speakLines(linesOf(segment), {
      from,
      rate: settings.rate,
      onLine: setLine,
      onDone: () => {
        setStatus("done");
        setFinished((f) => new Set(f).add(segment));
      },
      onError: (m) => {
        setError(m);
        setStatus("paused");
      },
    });
  };
  const pause = () => {
    playback.current?.stop();
    setStatus("paused");
  };

  const noVoice = waited && englishVoices(voices).length === 0;
  const once = settings.playOnce && !submitted;
  const total = segments[active].lines.length + 1;

  return (
    <section aria-label="Recording" className={`panel z-20 mb-6 p-4 lg:sticky lg:top-4 ${submitted ? "" : "sticky top-2"}`}>
      {!supported ? (
        <NoSound onTranscript={onTranscript} submitted={submitted} text="This browser cannot read text aloud." />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            {status === "playing" ? (
              <button type="button" className="btn btn-primary min-w-28" onClick={pause}>Pause</button>
            ) : (
              <button
                type="button"
                className="btn btn-primary min-w-28"
                disabled={once && finished.has(active) && status === "done"}
                onClick={() => play(active, status === "paused" ? line : 0)}
              >
                {status === "paused" ? "Continue" : finished.has(active) ? "Play again" : "Play"}
              </button>
            )}
            {status === "paused" && !once && (
              <button type="button" className="btn" onClick={() => play(active, 0)}>From the start</button>
            )}
            {segments.length > 1 && (
              <div role="group" aria-label="Part of the recording" className="flex flex-wrap gap-2">
                {segments.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    className="btn"
                    aria-pressed={active === i}
                    disabled={once && finished.has(i) && active !== i}
                    onClick={() => {
                      if (i === active) return;
                      playback.current?.stop();
                      setActive(i);
                      setLine(0);
                      setStatus("idle");
                      setError(null);
                    }}
                  >
                    Part {i + 1}{finished.has(i) ? " \u2713" : ""}
                  </button>
                ))}
              </div>
            )}
            <progress className="play-progress h-2 min-w-24 flex-1" max={total} value={status === "done" ? total : line} aria-label={`Part ${active + 1} progress`} />
          </div>
          <p role="status" className="mt-2 text-sm text-dust">
            {status === "playing"
              ? "Playing."
              : status === "done"
                ? active < segments.length - 1
                  ? `Part ${active + 1} is finished. Check your answers, then play part ${active + 2}.`
                  : "The recording is finished."
                : status === "paused"
                  ? "Paused. It continues from the start of the same sentence."
                  : "Read the questions first, then press Play."}
            {once ? " Each part plays once, like the exam." : ""}
          </p>
          {error && <p role="alert" className="mt-2 text-bad">{error}</p>}
          {(noVoice || error) && !submitted && <NoSound onTranscript={onTranscript} submitted={submitted} text={noVoice ? "This browser has no English voice." : ""} />}
          {!submitted && (
            <details className="mt-2 text-sm text-dust">
              <summary className="min-h-9 py-1 underline underline-offset-4">About this voice</summary>
              <p className="max-w-[65ch]">
                Your browser reads this script with a computer voice. Real exam recordings use actors with several accents, natural pauses and background sound, so also practise with real speech such as podcasts. You can change the voice and speed in <Link href="/settings" className="link">Settings</Link>.
              </p>
            </details>
          )}
        </>
      )}
    </section>
  );
}

function NoSound({ text, onTranscript, submitted }: { text: string; onTranscript: () => void; submitted: boolean }) {
  return (
    <div className="mt-2">
      <p>{text} You can read the transcript and answer from it. That score will not count as listening.</p>
      {!submitted && <button type="button" className="btn btn-small mt-2" onClick={onTranscript}>Read the transcript instead</button>}
    </div>
  );
}
