"use client";
import { useEffect, useRef, useState } from "react";

/** Counts up while `running`. Uses the clock, not tick counts, so a slow tab does not lose time. */
export function useStopwatch(initial: number, running: boolean) {
  const [seconds, setSeconds] = useState(initial);
  const exact = useRef(initial);
  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const t = window.setInterval(() => {
      const now = Date.now();
      // A gap of more than two minutes means the computer slept: do not count it.
      const gap = (now - last) / 1000;
      if (gap > 0 && gap < 120) exact.current += gap;
      last = now;
      setSeconds(Math.floor(exact.current));
    }, 1000);
    return () => window.clearInterval(t);
  }, [running]);
  const reset = () => {
    exact.current = 0;
    setSeconds(0);
  };
  return { seconds, reset };
}
