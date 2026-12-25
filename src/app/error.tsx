"use client";
import Link from "next/link";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div role="alert">
      <h1 className="text-3xl font-bold">Something went wrong on this page</h1>
      <p className="mt-3 max-w-[60ch] text-dust">Your saved work is still in this browser. Try again. If it keeps happening, export your data in Settings.</p>
      <div className="mt-5 flex gap-3">
        <button type="button" className="btn btn-primary" onClick={reset}>Try again</button>
        <Link className="btn" href="/settings">Settings</Link>
      </div>
    </div>
  );
}
