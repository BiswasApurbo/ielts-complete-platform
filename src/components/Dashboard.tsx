"use client";
import Link from "next/link";
import { weakestTypes } from "@/lib/analytics";
import { addDays, diffDays, formatDay, streak } from "@/lib/dates";
import type { CatalogItem } from "@/lib/focus";
import { MODULES, TYPE_LABELS } from "@/lib/labels";
import { dayLoad } from "@/lib/plan";
import { useApp, useToday } from "@/lib/store";
import { FocusList } from "./FocusList";
import { LoadLine } from "./Plan";
import { PlanTaskRow } from "./PlanTaskRow";
import { Empty, formatWhen, Loading, Meter, Section } from "./ui";

export function Dashboard({ catalog }: { catalog: CatalogItem[] }) {
  const today = useToday();
  const { attempts, plan, activeDays, settings, vocab } = useApp((s) => s);
  if (!today) return <Loading />;
  const enabled = MODULES.filter((m) => settings.modules[m.id]).map((m) => m.id);
  const day = plan?.days.find((d) => d.date === today);
  const left = plan ? diffDays(today, plan.examDate) : null;
  const run = streak(activeDays, today);
  const weak = weakestTypes(attempts, { modules: enabled, limit: 3 });
  const recent = [...attempts].sort((a, b) => b.finishedAt - a.finishedAt).slice(0, 5);
  const due = Object.values(vocab).filter((c) => c.due <= today).length;
  const items = Object.fromEntries(catalog.map((c) => [c.id, c]));
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));

  return (
    <div className="grid gap-x-14 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div>
        <Section
          title={day || left === 0 ? `Today, ${formatDay(today, "long")}` : "Today"}
          id="today"
          aside={left !== null && left >= 0 ? <Link href="/plan" className="link">{left === 0 ? "Exam today" : `${left} ${left === 1 ? "day" : "days"} to the exam`}</Link> : null}
        >
          {day ? (
            <>
              <LoadLine day={day} load={dayLoad(day)} />
              <ul className="mt-2 border-t border-line">{day.tasks.map((t) => <PlanTaskRow key={t.id} task={t} catalog={catalog} />)}</ul>
              {day.tasks.length > 0 && day.tasks.every((t) => t.done) && <p role="status" className="mt-3 font-bold text-good">Today&rsquo;s plan is finished.</p>}
            </>
          ) : left === 0 ? (
            <p>Your exam is today. No study tasks. Good luck.</p>
          ) : (
            <Empty>
              <p>{plan ? "Your exam date has passed." : "You have no study plan yet. Give your exam date and daily minutes, and you get a list for each day."}</p>
              <Link href="/plan" className="btn btn-primary mt-4">Make {plan ? "a new" : "my"} plan</Link>
            </Empty>
          )}
        </Section>
        <Section title={attempts.length ? "Best use of your next 15 minutes" : "Good places to start"} id="focus"><FocusList catalog={catalog} /></Section>
      </div>

      <div>
        <Section title="Streak" id="streak">
          <p><span className="text-4xl font-bold tabular-nums">{run}</span> <span className="text-dust">{run === 1 ? "day" : "days"} in a row</span></p>
          <ol className="mt-3 flex gap-2" aria-label="Last seven days">
            {week.map((d) => {
              const on = activeDays.includes(d);
              return (
                <li key={d} className="grid flex-1 justify-items-center gap-1 text-sm text-dust">
                  <span aria-hidden="true" className={`grid h-9 w-full max-w-12 place-items-center rounded-md ${on ? "bg-yellow font-bold text-board" : "border border-line"}`}>{on ? "\u2713" : ""}</span>
                  <span aria-hidden="true">{formatDay(d).slice(0, 2)}</span>
                  <span className="sr-only">{formatDay(d)}: {on ? "practised" : "no practice"}</span>
                </li>
              );
            })}
          </ol>
          {due > 0 && <p className="mt-4"><Link className="link" href="/vocabulary/review">{due} vocabulary {due === 1 ? "word is" : "words are"} due</Link></p>}
        </Section>
        <Section title="Weakest areas" id="weak" aside={attempts.length > 0 ? <Link href="/analytics" className="link">All progress</Link> : null}>
          {weak.length === 0 ? <p className="text-dust">{attempts.length === 0 ? "Finish a few drills to see them here." : "No clear weak type yet. Keep trying different question types."}</p> : (
            <ul className="grid gap-3">
              {weak.map((s) => (
                <li key={s.type}>
                  <Link href={`/${s.module}/type/${s.type}`} className="link">{TYPE_LABELS[s.type]}</Link>
                  <Meter value={s.mastery!} label={TYPE_LABELS[s.type]} />
                </li>
              ))}
            </ul>
          )}
        </Section>
        <Section title="Recent scores" id="recent">
          {recent.length === 0 ? <p className="text-dust">No scores yet.</p> : (
            <ul className="border-t border-line">
              {recent.map((a) => {
                const item = items[a.itemId];
                return (
                  <li key={a.id} className="flex items-center justify-between gap-4 border-b border-line py-2">
                    <span className="min-w-0">
                      {item ? <Link className="font-semibold hover:text-yellow hover:underline" href={a.basis === "marked" ? `${item.href}?attempt=${a.id}` : item.href}>{TYPE_LABELS[a.type]}</Link> : TYPE_LABELS[a.type]}
                      <span className="block text-sm text-dust">{formatWhen(a.finishedAt)}{a.basis === "self" ? ", self-check" : ""}</span>
                    </span>
                    <strong className="tabular-nums">{a.score}/{a.total}</strong>
                  </li>
                );
              })}
            </ul>
          )}
        </Section>
      </div>
    </div>
  );
}
