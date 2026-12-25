"use client";
import { useState } from "react";
import { countWords } from "@/lib/essayCheck";
import type { WritingTask } from "@/lib/types";

/** Sample first, then the notes below it. Closed at the start so the student writes first. */
export function SampleAnswer({ task }: { task: WritingTask }) {
  const [open, setOpen] = useState(false);
  return (
    <section aria-labelledby="sample-h" className="mt-12 border-t border-line pt-8">
      <div className="flex flex-wrap items-center gap-4">
        <h2 id="sample-h" className="text-2xl font-bold">Sample answer</h2>
        <button type="button" className="btn" aria-expanded={open} aria-controls="sample" onClick={() => setOpen(!open)}>
          {open ? "Hide sample and notes" : "Show sample and notes"}
        </button>
      </div>
      {!open && <p className="mt-2 text-dust">Write your own answer first. You will learn more from the sample when you can compare.</p>}
      <div id="sample" hidden={!open} className="mt-5">
        <div className="passage max-w-[68ch]" data-size="normal">
          {task.sample.map((p) => <p key={p} className="mb-4">{p}</p>)}
        </div>
        <p className="text-sm text-dust">{countWords(task.sample.join(" "))} words. One good way to answer, in plain words. It is a practice sample, not an official or graded answer.</p>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div>
            <h3 className="mb-2 text-lg font-bold">Ideas to start from</h3>
            <ul className="grid list-disc gap-1.5 pl-5">{task.notes.brainstorm.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div>
            <h3 className="mb-2 text-lg font-bold">Useful words</h3>
            <dl className="grid gap-1.5">
              {task.notes.vocabulary.map((v) => <div key={v.term}><dt className="inline font-bold">{v.term}: </dt><dd className="inline text-dust">{v.meaning}</dd></div>)}
            </dl>
          </div>
          <div>
            <h3 className="mb-2 text-lg font-bold">How it is built</h3>
            <ul className="grid gap-1.5">{task.notes.structure.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>
        {task.derived && task.derived.length > 0 && (
          <div className="mt-8">
            <h3 className="mb-2 text-lg font-bold">Where the worked-out numbers come from</h3>
            <ul className="grid gap-1 text-dust">
              {task.derived.map((d) => <li key={d.value + d.how}><strong className="text-chalk">{d.value}</strong>: {d.how}</li>)}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
