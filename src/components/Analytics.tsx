"use client";
import Link from "next/link";
import { useState } from "react";
import { allSkills, byModule, ESTIMATE_TABLE, openMistakes, practiceEstimate, scoreSeries, trapCounts, WEAK_BELOW, STRONG_FROM, weakestTypes, type TypeSkill } from "@/lib/analytics";
import type { CatalogItem } from "@/lib/focus";
import { MODULES, moduleOf, TRAPS, TYPE_LABELS } from "@/lib/labels";
import { useApp, useReady } from "@/lib/store";
import type { ModuleId, SeriesFigure, SkillType } from "@/lib/types";
import { FocusList } from "./FocusList";
import { SeriesChart } from "./figures/SeriesChart";
import { Empty, formatWhen, Loading, Meter, ModuleDot, Section } from "./ui";

const LEVEL: Record<TypeSkill["level"], string> = { new: "Not enough work yet", weak: "Weak", building: "Getting there", strong: "Strong" };

export function Analytics({ catalog }: { catalog: CatalogItem[] }) {
  const ready = useReady();
  const attempts = useApp((s) => s.attempts);
  const enabled = useApp((s) => s.settings.modules);
  const [module, setModule] = useState<ModuleId | null>(null);
  const [type, setType] = useState<SkillType | "all">("all");
  if (!ready) return <Loading />;

  const modules = MODULES.filter((m) => enabled[m.id]);
  if (attempts.length === 0) {
    return (
      <>
        <Empty>No scores yet. Finish one drill and your progress appears here.</Empty>
        <div className="mt-10"><Section title="Start with one of these" id="focus"><FocusList catalog={catalog} limit={4} /></Section></div>
      </>
    );
  }
  const totals = byModule(attempts);
  const current = module && enabled[module] ? module : (modules.find((m) => totals[m.id].attempts > 0) ?? modules[0]).id;
  const skills = allSkills(attempts, [current]);
  const chosen = type !== "all" && moduleOf(type) === current ? type : "all";
  const points = scoreSeries(attempts, (a) => a.module === current && (chosen === "all" || a.type === chosen)).slice(-30);
  const weak = weakestTypes(attempts, { modules: modules.map((m) => m.id), limit: 3 });
  const traps = trapCounts(attempts).slice(0, 5);
  const mistakes = openMistakes(attempts).length;
  const self = current === "writing" || current === "speaking";
  const titles = Object.fromEntries(catalog.map((c) => [c.id, c]));
  const chart: SeriesFigure = {
    kind: "line", title: `${MODULES.find((m) => m.id === current)!.label} scores over time`, xLabel: "Attempts, oldest to newest", yLabel: "Score (%)", unit: "%",
    categories: points.map((p) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(p.at)),
    series: [{ name: "Score", values: points.map((p) => p.percent) }],
  };

  return (
    <>
      <div className="grid gap-x-12 lg:grid-cols-2">
        <Section title="Your weakest question types" id="weak">
          {weak.length === 0 ? (
            <Empty>No weak type found yet. A type needs at least 4 answered marks before it is judged, and types above {STRONG_FROM * 100}% are left out.</Empty>
          ) : (
            <ol className="grid gap-4">
              {weak.map((s) => (
                <li key={s.type}>
                  <Link className="link" href={`/${s.module}/type/${s.type}`}>{TYPE_LABELS[s.type]}</Link>
                  <span className="text-dust"> {LEVEL[s.level]}, from {s.evidence} marks</span>
                  <Meter value={s.mastery!} label={TYPE_LABELS[s.type]} />
                </li>
              ))}
            </ol>
          )}
        </Section>
        <Section title="Do these next" id="focus"><FocusList catalog={catalog} /></Section>
      </div>

      <Section title="Scores by module" id="scores">
        <div role="group" aria-label="Choose a module" className="mb-5 flex flex-wrap gap-2">
          {modules.map((m) => (
            <button key={m.id} type="button" className="btn" aria-pressed={current === m.id} onClick={() => setModule(m.id)}>
              <ModuleDot module={m.id} />{m.label}
              <span className="tabular-nums">{totals[m.id].accuracy === null ? "no scores" : `${Math.round(totals[m.id].accuracy! * 100)}%`}</span>
            </button>
          ))}
        </div>
        {self && <p className="mb-4 max-w-[65ch] text-dust">These are your own checklist results, not marks from an answer key. Do not compare them with Reading or Listening.</p>}
        <div className="grid gap-8 xl:grid-cols-2">
          <div className="panel min-w-0 p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-bold">Over time</h3>
              <label className="flex items-center gap-2 text-sm">
                Show
                <select className="field max-w-52 py-1" value={chosen} onChange={(e) => setType(e.target.value as SkillType | "all")}>
                  <option value="all">All types</option>
                  {skills.map((s) => <option key={s.type} value={s.type}>{TYPE_LABELS[s.type]}</option>)}
                </select>
              </label>
            </div>
            {points.length === 0 ? <Empty>No scores for this choice yet.</Empty> : <SeriesChart figure={chart} yMax={100} height={300} />}
          </div>
          <div className="panel p-4 sm:p-5">
            <h3 className="mb-1 font-bold">By question type</h3>
            <p className="mb-4 text-sm text-dust">Recent work counts more. Under {WEAK_BELOW * 100}% is weak, {STRONG_FROM * 100}% or more is strong.</p>
            <ul className="grid gap-3.5">
              {skills.map((s) => (
                <li key={s.type}>
                  <div className="flex justify-between gap-3 text-sm"><span className="font-semibold">{TYPE_LABELS[s.type]}</span><span className="text-dust">{LEVEL[s.level]}</span></div>
                  {s.mastery !== null && s.level !== "new" && <Meter value={s.mastery} label={TYPE_LABELS[s.type]} />}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <div className="grid gap-x-12 lg:grid-cols-2">
        <Section title="Traps that catch you" id="traps" aside={mistakes > 0 ? <Link className="link" href="/analytics/mistakes">Open {mistakes} {mistakes === 1 ? "mistake" : "mistakes"}</Link> : null}>
          {traps.length === 0 ? <Empty>No pattern yet. Wrong answers in Reading and Listening are sorted by trap here.</Empty> : (
            <ol className="grid gap-4">
              {traps.map((t) => (
                <li key={t.trap}>
                  <strong>{TRAPS[t.trap].label}</strong> <span className="text-dust">({t.count} {t.count === 1 ? "time" : "times"}, in {t.types.slice(0, 2).map((x) => TYPE_LABELS[x]).join(" and ")}{t.types.length > 2 ? " and others" : ""})</span>
                  <p className="max-w-[60ch] text-dust">{TRAPS[t.trap].note}</p>
                </li>
              ))}
            </ol>
          )}
        </Section>
        <Section title="Practice estimate" id="estimate">
          <Estimate module="reading" show={enabled.reading} />
          <Estimate module="listening" show={enabled.listening} />
          <p className="max-w-[60ch] text-dust">This is a rough practice estimate, not an official IELTS band score. Only the real exam gives you one.</p>
          <details className="mt-2 text-dust">
            <summary className="min-h-9 py-1 underline underline-offset-4">How it is worked out</summary>
            <p className="max-w-[60ch]">We take your newest marks (about the last 60), scale them to 40 questions, and read this rough table. The range is half a point each side. Drills here are shorter than the exam and the timer is optional, so real results can differ.</p>
            <table className="mt-3 text-sm">
              <thead><tr><th scope="col" className="pr-6 text-left">Correct out of 40</th><th scope="col" className="text-left">Estimate</th></tr></thead>
              <tbody>{ESTIMATE_TABLE.map(([min, band]) => <tr key={min}><td className="pr-6">{min} or more</td><td>{band}</td></tr>)}</tbody>
            </table>
          </details>
        </Section>
      </div>

      <Section title="Recent attempts" id="recent">
        <ul className="border-t border-line">
          {[...attempts].sort((a, b) => b.finishedAt - a.finishedAt).slice(0, 15).map((a) => {
            const item = titles[a.itemId];
            return (
              <li key={a.id} className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 border-b border-line px-2 py-1.5">
                <span className="min-w-0">
                  {item ? <Link className="link" href={a.basis === "marked" ? `${item.href}?attempt=${a.id}` : item.href}>{item.title}</Link> : a.itemId}
                  <span className="block text-sm text-dust">{TYPE_LABELS[a.type]}, {formatWhen(a.finishedAt)}{a.withoutAudio ? ", read from the transcript (not counted)" : ""}</span>
                </span>
                <span className="font-bold tabular-nums">{a.score}/{a.total}{a.basis === "self" ? <span className="font-normal text-dust"> self-check</span> : ""}</span>
              </li>
            );
          })}
        </ul>
      </Section>
    </>
  );
}

function Estimate({ module, show }: { module: "reading" | "listening"; show: boolean }) {
  const attempts = useApp((s) => s.attempts);
  if (!show) return null;
  const e = practiceEstimate(attempts, module);
  const name = module === "reading" ? "Reading" : "Listening";
  return (
    <p className="mb-3">
      <strong>{name}: </strong>
      {e.ready ? (
        <><span className="text-2xl font-bold tabular-nums">{e.low} to {e.high}</span> <span className="text-dust">practice estimate, from {e.score} of {e.total} marks (about {e.outOf40} out of 40)</span></>
      ) : (
        <span className="text-dust">{e.marksNeeded} more {e.marksNeeded === 1 ? "question" : "questions"} to go before an estimate makes sense.</span>
      )}
    </p>
  );
}
