"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV } from "@/lib/nav";
import { useApp, useSaveOk } from "@/lib/store";
import { ModuleDot } from "./ui";
import { PlanKeeper } from "./PlanKeeper";

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const modules = useApp((s) => s.settings.modules);
  const saveOk = useSaveOk();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const menuButton = useRef<HTMLButtonElement>(null);
  const shortcuts = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el.closest("input:not([type=checkbox],[type=radio]), textarea, select, [contenteditable]");
      if (e.key === "Escape" && openOn) {
        setOpenOn(null);
        menuButton.current?.focus();
      }
      if (e.key === "?" && !typing && !shortcuts.current?.open) shortcuts.current?.showModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openOn]);

  const items = NAV.filter((n) => !n.module || modules[n.module]);
  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[15rem_minmax(0,1fr)]">
      <a href="#main" className="btn btn-primary absolute top-2 left-2 z-50 -translate-y-20 focus:translate-y-0">
        Skip to main content
      </a>
      <header className="relative z-30 border-b border-line bg-board lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 lg:px-5 lg:py-6">
          <Link href="/" className="text-lg leading-tight font-bold">
            IELTS <span className="text-yellow">Complete</span> Platform
          </Link>
          <button
            ref={menuButton}
            type="button"
            className="btn btn-small min-h-11 lg:hidden"
            aria-expanded={open}
            aria-controls="nav"
            onClick={() => setOpenOn(open ? null : path)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
        <nav id="nav" aria-label="Main" className={`${open ? "block" : "hidden"} max-h-[calc(100dvh-4rem)] overflow-y-auto px-3 pb-4 lg:block lg:max-h-none`}>
          <ul className="grid gap-0.5">
            {items.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={() => setOpenOn(null)}
                  aria-current={isActive(n.href) ? "page" : undefined}
                  className="flex min-h-11 items-center gap-3 rounded-md px-3 text-dust hover:bg-panel hover:text-chalk aria-[current=page]:bg-raised aria-[current=page]:font-bold aria-[current=page]:text-chalk"
                >
                  {n.module ? <ModuleDot module={n.module} /> : <span aria-hidden="true" className="size-2.5 flex-none rounded-full border border-edge" />}
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <button type="button" className="mt-3 min-h-11 px-3 text-sm text-dust underline underline-offset-4 hover:text-chalk" onClick={() => shortcuts.current?.showModal()}>
            Keyboard shortcuts
          </button>
        </nav>
      </header>
      <div className="min-w-0">
        {!saveOk && (
          <p role="alert" className="border-b border-bad px-4 py-3 text-bad">
            Your browser could not save your progress. Storage may be full or blocked. Export your data in Settings before you close this tab.
          </p>
        )}
        <PlanKeeper />
        <main id="main" tabIndex={-1} className="mx-auto max-w-[88rem] px-4 py-7 outline-none sm:px-8 lg:py-10">
          {children}
        </main>
        <footer className="mx-auto max-w-[88rem] px-4 pb-10 text-sm text-dust sm:px-8">
          Independent practice site with original content. Not connected to or approved by the owners of IELTS. Your work stays in this browser.
        </footer>
      </div>
      <dialog
        ref={shortcuts}
        aria-labelledby="keys-h"
        className="panel m-auto w-[min(32rem,calc(100vw-2rem))] p-6 text-chalk backdrop:bg-black/60"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <h2 id="keys-h" className="mb-4 text-xl font-bold">Keyboard shortcuts</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-3">
          {[
            ["?", "Open this list"],
            ["H", "Highlight the selected passage text"],
            ["U", "Underline the selected passage text"],
            ["E", "Erase marks from the selected passage text"],
            ["Tab, Enter", "In \u201cBy sentence\u201d mode: move to a sentence and mark it"],
            ["Space", "Vocabulary review: show the answer"],
            ["1 / 2", "Vocabulary review: not yet / I knew it"],
          ].map(([k, v]) => (
            <div key={k} className="contents">
              <dt><kbd className="rounded border border-edge bg-raised px-2 py-0.5 text-sm">{k}</kbd></dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <form method="dialog" className="mt-6">
          <button className="btn btn-primary">Close</button>
        </form>
      </dialog>
    </div>
  );
}
