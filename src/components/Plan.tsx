"use client";
import { useState } from "react";
import { addDays, diffDays, formatDay } from "@/lib/dates";
import { rankNeeds, type CatalogItem } from "@/lib/focus";
import { TYPE_LABELS, ALL_TYPES, moduleOf } from "@/lib/labels";
import { buildPlan, checkPlanInput, dayLoad, MAX_DAILY, MIN_DAILY, planProgress, reprioritise, type PlanDay, type StudyPlan } from "@/lib/plan";
import { getState, setState, useApp, useToday } from "@/lib/store";
import { PlanTaskRow } from "./PlanTaskRow";
import { Loading, Meter, Section } from "./ui";

function currentNeeds() {
  const { attempts, settings } = getState();
  return rankNeeds(ALL_TYPES.filter((t) => settings.modules[moduleOf(t)]), attempts, Date.now());
}

export function Plan({ catalog }: { catalog: CatalogItem[] }) {
  const today = useToday();
  const plan = useApp((s) => s.plan);
  const [editing, setEditing] = useState(false);
  if (!today) return <Loading />;
  if (!plan) return <Setup today={today} />;
  if (editing) return <Setup today={today} old={plan} onDone={() => setEditing(false)} />;
  return <PlanView plan={plan} today={today} catalog={catalog} onEdit={() => setEditing(true)} />;
}

function Setup({ today, old, onDone }: { today: string; old?: StudyPlan; onDone?: () => void }) {
  const [date, setDate] = useState(old && old.examDate > today ? old.examDate : "");
  const [minutes, setMinutes] = useState(String(old?.dailyMinutes ?? 60));
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      noValidate
      className="panel max-w-xl p-5 sm:p-7"
      onSubmit={(e) => {
        e.preventDefault();
        const daily = Math.round(Number(minutes));
        const problem = date === "" ? "Choose your exam date." : checkPlanInput(today, date, minutes.trim() === "" ? NaN : daily);
        setError(problem);
        if (problem) return;
        setState((s) => ({ ...s, planNotice: null, plan: buildPlan({ today, examDate: date, dailyMinutes: daily, needs: currentNeeds() }) }));
        onDone?.();
      }}
    >
      <h2 className="text-xl font-bold">{old ? "Make a new plan" : "Make your plan"}</h2>
      {old && <p className="mt-1 text-dust">This replaces the plan you have now, including its ticks and moved tasks. Your scores and essays stay.</p>}
      <label htmlFor="exam" className="mt-5 block font-semibold">Exam date</label>
      <input id="exam" type="date" className="field mt-1" min={addDays(today, 1)} max={addDays(today, 365)} value={date} onChange={(e) => setDate(e.target.value)} aria-describedby="plan-error" />
      <label htmlFor="mins" className="mt-5 block font-semibold">Minutes you can study each day</label>
      <input id="mins" type="number" inputMode="numeric" className="field mt-1 w-32" min={MIN_DAILY} max={MAX_DAILY} step={5} value={minutes} onChange={(e) => setMinutes(e.target.value)} aria-describedby="mins-help plan-error" />
      <p id="mins-help" className="mt-1 text-sm text-dust">From {MIN_DAILY} to {MAX_DAILY}. Choose a number you can keep on a busy day.</p>
      <p id="plan-error" role="alert" className="mt-3 text-bad">{error}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button className="btn btn-primary">{old ? "Replace my plan" : "Create plan"}</button>
        {old && <button type="button" className="btn" onClick={onDone}>Cancel</button>}
      </div>
    </form>
  );
}

function PlanView({ plan, today, catalog, onEdit }: { plan: StudyPlan; today: string; catalog: CatalogItem[]; onEdit: () => void }) {
  const [all, setAll] = useState(false);
  const [message, setMessage] = useState("");
  const [minutes, setMinutes] = useState(String(plan.dailyMinutes));
  const [timeError, setTimeError] = useState<string | null>(null);
  const progress = planProgress(plan);
  const left = diffDays(today, plan.examDate);
  const upcoming = plan.days.filter((d) => d.date > today);
  const past = plan.days.filter((d) => d.date < today).reverse();
  const now = plan.days.find((d) => d.date === today);
  const heavy = plan.days.filter((d) => d.date >= today && dayLoad(d).over > 0).length;
  const focus = rankNeeds(ALL_TYPES, useApp((s) => s.attempts), Date.parse(`${today}T23:59:59`)).slice(0, 3);

  if (left < 0) {
    return (
      <div className="panel max-w-xl p-6">
        <h2 className="text-xl font-bold">Your exam date has passed</h2>
        <p className="mt-2 text-dust">You finished {progress.done} of {progress.total} tasks. If you have a new exam date, make a new plan.</p>
        <button type="button" className="btn btn-primary mt-4" onClick={onEdit}>Make a new plan</button>
      </div>
    );
  }
  return (
    <>
      <div className="mb-8 grid gap-6 md:grid-cols-[auto_1fr]">
        <p className="text-dust"><span className="block text-5xl font-bold text-chalk tabular-nums">{left}</span>{left === 0 ? "exam day" : left === 1 ? "day to go" : "days to go"}</p>
        <div className="max-w-2xl">
          <p>Exam on <strong>{formatDay(plan.examDate, "long")}</strong>, {plan.dailyMinutes} minutes a day. {progress.done} of {progress.total} tasks done.</p>
          <div className="mt-2"><Meter value={progress.total ? progress.done / progress.total : 0} label="Tasks done" /></div>
          {heavy > 0 && <p className="mt-3 text-yellow">{heavy} {heavy === 1 ? "day is" : "days are"} longer than your {plan.dailyMinutes} minutes because of moved work. Each one shows how much longer.</p>}
        </div>
      </div>

      {left === 0 ? (
        <Section title="Today is the exam" id="today">
          <ul className="grid max-w-xl list-disc gap-2 pl-5">
            <li>No study today. You have done the work.</li>
            <li>Take the same identity document you used to book.</li>
            <li>Arrive early and eat something light first.</li>
            <li>In every part, leave no answer empty.</li>
          </ul>
        </Section>
      ) : now ? (
        <Section title={`Today, ${formatDay(today, "long")}`} id="today"><Day day={now} catalog={catalog} hideTitle /></Section>
      ) : null}

      {upcoming.length > 0 && (
        <Section title="Coming days" id="coming">
          <div className="grid gap-x-10 gap-y-7 lg:grid-cols-2">
            {(all ? upcoming : upcoming.slice(0, 6)).map((d) => <Day key={d.date} day={d} catalog={catalog} />)}
          </div>
          {upcoming.length > 6 && <button type="button" className="btn mt-6" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show fewer days" : `Show all ${upcoming.length} days`}</button>}
        </Section>
      )}

      <Section title="Adjust the plan" id="adjust">
        <p className="max-w-[65ch] text-dust">
          The plan puts more time on your weakest types. Right now that means {focus.map((f) => TYPE_LABELS[f.type]).join(", ")}. After new scores, rebuild the coming days. Today, finished tasks and moved tasks are kept.
        </p>
        <form noValidate className="mt-4 flex flex-wrap items-end gap-3" onSubmit={(e) => {
          e.preventDefault();
          const daily = Math.round(Number(minutes));
          const bad = !Number.isFinite(daily) || daily < MIN_DAILY || daily > MAX_DAILY;
          setTimeError(bad ? `Choose between ${MIN_DAILY} and ${MAX_DAILY} minutes a day.` : null);
          if (bad) return;
          setState((s) => (s.plan ? { ...s, plan: reprioritise(s.plan, currentNeeds(), today, daily) } : s));
          setMessage(left <= 1 ? "There are no later days to change." : "The coming days now follow your latest scores.");
        }}>
          <label>
            <span className="block text-sm text-dust">Minutes a day</span>
            <input type="number" inputMode="numeric" className="field mt-1 w-28" min={MIN_DAILY} max={MAX_DAILY} value={minutes} onChange={(e) => setMinutes(e.target.value)} aria-describedby="time-error" />
          </label>
          <button className="btn btn-primary">Rebuild from my latest scores</button>
          <button type="button" className="btn" onClick={onEdit}>Change exam date</button>
        </form>
        <p id="time-error" role="alert" className="mt-2 text-bad">{timeError}</p>
        <p role="status" className="mt-2 text-good">{message}</p>
      </Section>

      {past.length > 0 && (
        <details className="mb-10">
          <summary className="min-h-11 py-2 text-xl font-bold">Past days ({past.length})</summary>
          <ul className="mt-2 border-t border-line">
            {past.map((d) => {
              const done = d.tasks.filter((t) => t.done).length;
              return (
                <li key={d.date} className="border-b border-line px-2 py-2.5">
                  <strong>{formatDay(d.date)}</strong>: {done} done{d.movedOut.length > 0 ? `, ${d.movedOut.length} moved forward` : ""}
                </li>
              );
            })}
          </ul>
        </details>
      )}
    </>
  );
}

function Day({ day, catalog, hideTitle }: { day: PlanDay; catalog: CatalogItem[]; hideTitle?: boolean }) {
  const load = dayLoad(day);
  return (
    <div>
      {!hideTitle && <h3 className="font-bold">{formatDay(day.date, "long")}</h3>}
      <LoadLine day={day} load={load} />
      <ul className="mt-2 border-t border-line">{day.tasks.map((t) => <PlanTaskRow key={t.id} task={t} catalog={catalog} />)}</ul>
      {day.tasks.length === 0 && <p className="mt-2 text-dust">Nothing planned.</p>}
    </div>
  );
}

export function LoadLine({ day, load }: { day: PlanDay; load: ReturnType<typeof dayLoad> }) {
  return (
    <p className="text-sm text-dust">
      {load.total} minutes{load.added > 0 ? `, including ${load.added} moved here` : ""}
      {day.light ? ". Light day: rest matters now" : ""}
      {load.over > 0 && <strong className="text-yellow">. {load.over} over your {day.budget}</strong>}
    </p>
  );
}
