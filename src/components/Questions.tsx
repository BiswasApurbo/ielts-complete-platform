"use client";
import { Fragment } from "react";
import { countAnswerWords, inputKind, isOverLimit, STATUS_TEXT, trapFor, type Answers } from "@/lib/marking";
import { TRAPS } from "@/lib/labels";
import type { Drill, Question, QuestionResult } from "@/lib/types";

interface Props {
  drill: Drill;
  /** Number of the first question, so a full set counts 1 to 25. */
  first: number;
  answers: Answers;
  onAnswer: (id: string, value: string[]) => void;
  results: Record<string, QuestionResult> | null;
  onEvidence: (q: Question) => void;
  /** "paragraph C, sentence 2" */
  where: (q: Question) => string;
  evidenceLabel: string;
}

export const fieldId = (qid: string) => `q-${qid}`;

export function Questions(props: Props) {
  const { drill, first, answers, results } = props;
  const kind = inputKind(drill);
  const gapped = drill.body ?? (drill.diagram ? "diagram" : null);
  const used = new Set(drill.questions.flatMap((q) => answers[q.id] ?? []));
  const last = first + drill.questions.length - 1;

  return (
    <section aria-labelledby={`${drill.id}-h`} className="mb-10 last:mb-0">
      <h2 id={`${drill.id}-h`} className="text-lg font-bold">
        Questions {first} to {last}: <span className="font-normal">{drill.title}</span>
      </h2>
      <p className="mt-1 mb-4 max-w-[65ch] whitespace-pre-line text-dust">{drill.instructions}</p>

      {drill.options && (
        <ul className="mb-5 grid gap-x-6 gap-y-1.5 rounded-md border border-line bg-board p-4" aria-label="Choices">
          {drill.options.map((o) => (
            <li key={o.key} className={`flex gap-3 ${!results && !drill.reuse && used.has(o.key) ? "text-dust line-through" : ""}`}>
              <strong className="min-w-6">{o.key}</strong>
              {o.text}
            </li>
          ))}
        </ul>
      )}

      {drill.body && (
        <div className="mb-5 rounded-md border border-line bg-board p-4 leading-[3]">
          {drill.body.split("\n").map((line, i) => (
            <p key={i} className="min-h-2">
              <Gapped text={line} {...props} />
            </p>
          ))}
        </div>
      )}

      {drill.diagram && (
        <figure className="mb-5">
          <figcaption className="mb-2 font-semibold">{drill.diagram.caption}</figcaption>
          <ol className={`grid ${drill.diagram.layout === "flow" ? "gap-0" : "gap-px overflow-hidden rounded-md border border-edge bg-edge"}`}>
            {drill.diagram.parts.map((p, i) => (
              <li key={i}>
                {drill.diagram!.layout === "flow" && i > 0 && (
                  <svg aria-hidden="true" viewBox="0 0 12 20" className="mx-auto my-1 h-5 text-edge" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 0v17M1 12l5 6 5-6" />
                  </svg>
                )}
                <div className={`bg-board p-4 leading-[2.9] ${drill.diagram!.layout === "flow" ? "rounded-md border border-edge" : ""}`}>
                  <strong className="mr-2">{p.label}</strong>
                  <Gapped text={p.text} {...props} />
                </div>
              </li>
            ))}
          </ol>
        </figure>
      )}

      {gapped === null && (
        <ol className="grid gap-6">
          {drill.questions.map((q, i) => (
            <li key={q.id}>
              {kind === "tfng" || kind === "letters" ? (
                <Choices {...props} q={q} n={first + i} kind={kind} />
              ) : kind === "list" ? (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <label htmlFor={fieldId(q.id)} className="flex-1 basis-60">
                    <Num n={first + i} /> {q.prompt}
                  </label>
                  <Field {...props} q={q} n={first + i} labelled />
                </div>
              ) : q.prompt.includes("____") ? (
                <p className="leading-[3]">
                  <Num n={first + i} />{" "}
                  {q.prompt.split("____").map((part, k) => (
                    <Fragment key={k}>
                      {k > 0 && <Field {...props} q={q} n={first + i} />}
                      {part}
                    </Fragment>
                  ))}
                </p>
              ) : (
                <div className="grid gap-2">
                  <label htmlFor={fieldId(q.id)}>
                    <Num n={first + i} /> {q.prompt}
                  </label>
                  <div><Field {...props} q={q} n={first + i} labelled /></div>
                </div>
              )}
              {!results && kind === "text" && <LimitWarning {...props} q={q} />}
              {results && <Feedback {...props} q={q} n={first + i} />}
            </li>
          ))}
        </ol>
      )}

      {gapped !== null && !results && kind === "text" && drill.questions.map((q) => <LimitWarning key={q.id} {...props} q={q} />)}
      {gapped !== null && results && (
        <ol className="grid gap-4">
          {drill.questions.map((q, i) => <li key={q.id}><Feedback {...props} q={q} n={first + i} showNumber /></li>)}
        </ol>
      )}
    </section>
  );
}

const Num = ({ n }: { n: number }) => <strong className="mr-1 text-yellow tabular-nums">{n}</strong>;

function Gapped({ text, ...props }: Props & { text: string }) {
  return text.split(/(\[\[\d+\]\])/).map((part, i) => {
    const m = /^\[\[(\d+)\]\]$/.exec(part);
    if (!m) return <Fragment key={i}>{part}</Fragment>;
    const index = Number(m[1]) - 1;
    return (
      <span key={i} className="whitespace-nowrap">
        <Num n={props.first + index} />
        <Field {...props} q={props.drill.questions[index]} n={props.first + index} />
      </span>
    );
  });
}

function Field({ drill, answers, onAnswer, results, q, n, labelled }: Props & { q: Question; n: number; labelled?: boolean }) {
  const value = answers[q.id]?.[0] ?? "";
  const r = results?.[q.id];
  const tone = r ? (r.marks === r.maxMarks ? "border-good" : "border-bad") : "";
  const label = labelled ? undefined : `Answer ${n}`;
  if (inputKind(drill) === "list") {
    return (
      <select id={fieldId(q.id)} aria-label={label} disabled={!!results} value={value} onChange={(e) => onAnswer(q.id, e.target.value ? [e.target.value] : [])} className={`field mx-1 min-w-24 py-1 ${tone}`}>
        <option value="">Choose</option>
        {drill.options!.map((o) => <option key={o.key} value={o.key}>{o.key}</option>)}
      </select>
    );
  }
  return (
    <input
      id={fieldId(q.id)}
      aria-label={label}
      type="text"
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck={false}
      readOnly={!!results}
      value={value}
      onChange={(e) => onAnswer(q.id, e.target.value ? [e.target.value] : [])}
      className={`field mx-1 w-44 max-w-full py-1 leading-normal ${tone}`}
    />
  );
}

function Choices({ answers, onAnswer, results, q, n, kind }: Props & { q: Question; n: number; kind: "tfng" | "letters" }) {
  const options = kind === "tfng" ? ["TRUE", "FALSE", "NOT GIVEN"].map((key) => ({ key, text: "" })) : q.options!;
  const picked = answers[q.id] ?? [];
  const many = (q.choose ?? 1) > 1;
  const full = many && picked.length >= q.choose!;
  const r = results?.[q.id];
  return (
    <fieldset disabled={!!results}>
      <legend className="mb-2">
        <Num n={n} /> {q.prompt}
        {many && <span className="text-dust"> (Choose {q.choose === 2 ? "TWO" : q.choose} letters. {q.choose} marks.)</span>}
      </legend>
      <div className={kind === "tfng" ? "flex flex-wrap gap-2" : "grid gap-1.5"}>
        {options.map((o) => {
          const on = picked.includes(o.key);
          const right = r && q.answer.includes(o.key);
          return (
            <label
              key={o.key}
              className={`flex min-h-11 items-center gap-3 rounded-md border px-3 py-2 ${right ? "border-good" : r && on ? "border-bad" : on ? "border-yellow bg-yellow-deep" : "border-line hover:border-edge"}`}
            >
              <input
                type={many ? "checkbox" : "radio"}
                name={fieldId(q.id)}
                id={o === options[0] ? fieldId(q.id) : undefined}
                value={o.key}
                checked={on}
                disabled={many && full && !on}
                onChange={() => onAnswer(q.id, many ? (on ? picked.filter((p) => p !== o.key) : [...picked, o.key]) : [o.key])}
              />
              <span>
                <strong className={o.text ? "mr-2" : ""}>{o.key}</strong>
                {o.text}
                {right && <span className="ml-2 text-sm text-good">(answer)</span>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function LimitWarning({ drill, answers, q }: Props & { q: Question }) {
  const v = answers[q.id]?.[0] ?? "";
  if (!v || !isOverLimit(v, drill)) return null;
  return (
    <p role="status" className="mt-1 text-sm text-bad">
      &ldquo;{v}&rdquo; is {countAnswerWords(v)} words. The limit is {drill.maxWords}{drill.allowNumber ? " and/or a number" : ""}.
    </p>
  );
}

function answerText(drill: Drill, q: Question): string {
  const options = q.options ?? drill.options;
  if (!options || inputKind(drill) === "text") return q.answer.join(" / ");
  return q.answer.map((k) => {
    const text = options.find((o) => o.key === k)?.text;
    return text ? `${k} (${text})` : k;
  }).join(", ");
}

function Feedback({ drill, results, onEvidence, where, evidenceLabel, q, n, showNumber }: Props & { q: Question; n: number; showNumber?: boolean }) {
  const r = results![q.id];
  if (!r) return null;
  const ok = r.marks === r.maxMarks;
  const partial = !ok && r.marks > 0;
  const trap = trapFor(r);
  return (
    <div className={`mt-3 border-l-4 py-1 pl-4 ${ok ? "border-good" : "border-bad"}`}>
      <p className="font-bold">
        {showNumber && <Num n={n} />}
        <span className={ok ? "text-good" : "text-bad"}>
          <span aria-hidden="true">{ok ? "\u2713 " : "\u2717 "}</span>
          {partial ? `${r.marks} of ${r.maxMarks} marks` : STATUS_TEXT[r.status]}
        </span>
      </p>
      {!ok && (
        <p>
          Answer: <strong>{answerText(drill, q)}</strong>
          {r.given[0] && inputKind(drill) !== "letters" && inputKind(drill) !== "tfng" && <span className="text-dust"> (you wrote: {r.given.join(", ")})</span>}
        </p>
      )}
      <p className="mt-1 max-w-[65ch]">{q.explanation}</p>
      <p className="mt-1 text-dust">
        Proof ({where(q)}): <q className="font-serif text-chalk">{q.evidence.quote}</q>
      </p>
      {trap && r.status !== "blank" && (
        <p className="mt-1 text-sm text-dust">
          Trap: <strong className="text-chalk">{TRAPS[trap].label}.</strong> {TRAPS[trap].note}
        </p>
      )}
      <button type="button" className="link mt-1 min-h-9 text-sm" onClick={() => onEvidence(q)} aria-label={`${evidenceLabel}, question ${n}`}>
        {evidenceLabel}
      </button>
    </div>
  );
}
