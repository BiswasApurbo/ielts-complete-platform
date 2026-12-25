import Link from "next/link";
import type { ModuleId } from "@/lib/types";

const DOT: Record<ModuleId, string> = {
  reading: "bg-reading",
  listening: "bg-listening",
  writing: "bg-writing",
  speaking: "bg-speaking",
};

export function ModuleDot({ module }: { module: ModuleId }) {
  return <span aria-hidden="true" className={`inline-block size-2.5 flex-none rounded-full ${DOT[module]}`} />;
}

export function PageHeader({ title, children, back }: { title: string; children?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-8">
      {back && (
        <Link href={back.href} className="link mb-3 inline-flex min-h-9 items-center text-sm">
          <span aria-hidden="true" className="mr-1.5">&larr;</span>
          {back.label}
        </Link>
      )}
      <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
      {children && <div className="mt-3 max-w-[65ch] text-lg text-dust">{children}</div>}
    </div>
  );
}

export function Section({ title, children, aside, id }: { title: string; children: React.ReactNode; aside?: React.ReactNode; id?: string }) {
  return (
    <section className="mb-10" aria-labelledby={id ? `${id}-h` : undefined} id={id}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={id ? `${id}-h` : undefined} className="text-xl font-bold">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** A bar with its value written next to it. */
export function Meter({ value, label, color = "bg-yellow" }: { value: number; label: string; color?: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <span className="flex items-center gap-3">
      <span role="img" aria-label={`${label}: ${pct}%`} className="h-2 min-w-16 flex-1 overflow-hidden rounded-full bg-raised">
        <span className={`block h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </span>
      <span aria-hidden="true" className="w-11 text-right text-sm tabular-nums">{pct}%</span>
    </span>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-lg border border-dashed border-edge px-5 py-6 text-dust">{children}</div>;
}

export function Loading() {
  return <div aria-busy="true" className="py-10 text-dust">Loading your saved work…</div>;
}

export function formatSeconds(s: number): string {
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

export function formatWhen(t: number): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(t);
}
