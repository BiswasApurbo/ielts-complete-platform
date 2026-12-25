"use client";
/** MediaRecorder with every failure turned into a plain message. Takes live in memory only. */
import { useCallback, useEffect, useRef, useState } from "react";

export interface Take {
  id: number;
  url: string;
  seconds: number;
  file: string;
}
export type RecorderStatus = "idle" | "asking" | "recording";

function explain(e: unknown): string {
  const name = e instanceof DOMException ? e.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") return "The microphone is blocked. Allow it in your browser's site settings, then try again. You can still practise with the timers and sample answers.";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "No microphone was found. Connect one and try again. You can still practise with the timers and sample answers.";
  if (name === "NotReadableError" || name === "AbortError") return "Another app is using the microphone. Close it and try again.";
  return "Recording did not start. You can still practise with the timers and sample answers.";
}

export function useRecorder(fileBase: string) {
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [takes, setTakes] = useState<Take[]>([]);
  const [seconds, setSeconds] = useState(0);
  const rec = useRef<{ recorder: MediaRecorder; stream: MediaStream } | null>(null);
  const urls = useRef<string[]>([]);
  const alive = useRef(true);
  const request = useRef(0);
  const giveUp = useRef<(() => void) | null>(null);

  const stop = useCallback(() => {
    // Also cancels a permission request that has not been answered yet.
    request.current++;
    giveUp.current?.();
    const r = rec.current;
    if (r && r.recorder.state !== "inactive") r.recorder.stop();
    else setStatus("idle");
  }, []);

  useEffect(() => {
    alive.current = true;
    const list = urls.current;
    return () => {
      // A permission answer that arrives later sees alive = false and closes its stream.
      alive.current = false;
      const r = rec.current;
      if (r && r.recorder.state !== "inactive") r.recorder.stop();
      r?.stream.getTracks().forEach((t) => t.stop());
      list.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  useEffect(() => {
    if (status !== "recording") return;
    const from = Date.now();
    const t = window.setInterval(() => setSeconds(Math.floor((Date.now() - from) / 1000)), 250);
    return () => window.clearInterval(t);
  }, [status]);

  const start = useCallback(async (): Promise<boolean> => {
    if (rec.current) return false;
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("This browser cannot record sound here. Recording needs a modern browser and a secure (https) page. You can still practise with the timers and sample answers.");
      return false;
    }
    const mine = ++request.current;
    setStatus("asking");
    let stream: MediaStream;
    // The browser may leave its question open for ever, so stop() must be able to end the wait.
    const cancelled = new Promise<null>((resolve) => {
      giveUp.current = () => resolve(null);
    });
    const asked = navigator.mediaDevices.getUserMedia({ audio: true });
    try {
      const got = await Promise.race([asked, cancelled]);
      if (!got) {
        asked.then((s) => s.getTracks().forEach((t) => t.stop())).catch(() => {});
        return false;
      }
      stream = got;
    } catch (e) {
      if (alive.current && mine === request.current) {
        setError(explain(e));
        setStatus("idle");
      }
      return false;
    }
    if (!alive.current || mine !== request.current) {
      stream.getTracks().forEach((t) => t.stop());
      return false;
    }
    try {
      const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"].find((t) => MediaRecorder.isTypeSupported(t));
      const recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      const chunks: Blob[] = [];
      const from = Date.now();
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      recorder.onerror = () => setError("Recording stopped because of a browser error. Try again.");
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        rec.current = null;
        if (!alive.current) return;
        setStatus("idle");
        if (chunks.length === 0) {
          setError("Nothing was recorded. Check your microphone and try again.");
          return;
        }
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        const url = URL.createObjectURL(blob);
        urls.current.push(url);
        const ext = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm";
        setTakes((t) => {
          const id = (t[0]?.id ?? 0) + 1;
          return [{ id, url, seconds: Math.round((Date.now() - from) / 1000), file: `${fileBase}-take-${id}.${ext}` }, ...t];
        });
      };
      // Unplugging the microphone ends the track: keep what was recorded so far.
      stream.getAudioTracks()[0]?.addEventListener("ended", () => recorder.state !== "inactive" && recorder.stop());
      rec.current = { recorder, stream };
      recorder.start(1000);
      setSeconds(0);
      setStatus("recording");
      return true;
    } catch (e) {
      stream.getTracks().forEach((t) => t.stop());
      rec.current = null;
      setError(explain(e));
      setStatus("idle");
      return false;
    }
  }, [fileBase]);

  const remove = (id: number) => {
    const take = takes.find((t) => t.id === id);
    if (take) URL.revokeObjectURL(take.url);
    setTakes(takes.filter((t) => t.id !== id));
  };

  return { status, error, takes, seconds, start, stop, remove };
}
