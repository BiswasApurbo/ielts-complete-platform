export interface GuideText {
  what: string;
  steps: string[];
  watchOut: string;
  tip: string;
}

/** "How to solve this": native details, so it works with keyboard and without scripts. */
export function Guide({ guide, title, open }: { guide: GuideText; title: string; open?: boolean }) {
  return (
    <details open={open} className="group mb-6 rounded-lg border border-line px-5 py-3">
      <summary className="min-h-9 py-1 font-bold">{title}</summary>
      <div className="max-w-[65ch] pt-2 pb-2">
        <p>{guide.what}</p>
        <ol className="mt-3 grid list-decimal gap-1.5 pl-5 marker:font-bold marker:text-yellow">
          {guide.steps.map((s) => <li key={s}>{s}</li>)}
        </ol>
        <p className="mt-3"><strong>Watch out:</strong> {guide.watchOut}</p>
        <p className="mt-2"><strong>Tip:</strong> {guide.tip}</p>
      </div>
    </details>
  );
}
