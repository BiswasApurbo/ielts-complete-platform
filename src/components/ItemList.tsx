import Link from "next/link";
import { ScoreTag } from "./ScoreTag";

export interface Row {
  id: string;
  href: string;
  title: string;
  note?: string;
}

/** A ruled list of links with the last score on the right. */
export function ItemList({ rows, scores = true }: { rows: Row[]; scores?: boolean }) {
  return (
    <ul className="border-t border-line">
      {rows.map((r) => (
        <li key={r.id} className="border-b border-line">
          <Link href={r.href} className="group flex min-h-14 items-center gap-4 px-2 py-2.5 hover:bg-panel">
            <span className="min-w-0 flex-1">
              <span className="block font-semibold group-hover:text-yellow">{r.title}</span>
              {r.note && <span className="block text-sm text-dust">{r.note}</span>}
            </span>
            {scores && <ScoreTag itemId={r.id} />}
          </Link>
        </li>
      ))}
    </ul>
  );
}
