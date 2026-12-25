"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { addMark, clearRange, segments, sentences, type MarkStyle } from "@/lib/textMarks";
import type { TextMark } from "@/lib/types";
import { useApp } from "@/lib/store";

export interface TextBlock {
  ref: string;
  /** Shown before the text: a paragraph letter or a speaker's name. */
  label?: string;
  text: string;
}

type Tool = MarkStyle | "erase";
interface Range { ref: string; start: number; end: number }

const TOOLS: { id: Tool; label: string; key: string }[] = [
  { id: "highlight", label: "Highlight", key: "H" },
  { id: "underline", label: "Underline", key: "U" },
  { id: "erase", label: "Erase", key: "E" },
];

function apply(marks: TextMark[], tool: Tool, ranges: Range[]): TextMark[] {
  return ranges.reduce(
    (m, r) => (tool === "erase" ? clearRange(m, r.ref, r.start, r.end) : addMark(m, { ...r, style: tool })),
    marks,
  );
}

/** Passage or transcript with highlight and underline tools, and one evidence quote that can be shown. */
export function TextPanel({
  blocks,
  marks,
  onMarks,
  evidence,
  heading,
  serif = true,
}: {
  blocks: TextBlock[];
  marks: TextMark[];
  /** Leave out for read-only text. */
  onMarks?: (m: TextMark[]) => void;
  evidence?: { ref: string; quote: string; nonce: number } | null;
  heading: string;
  serif?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const saved = useRef<Range[]>([]);
  const [hasSelection, setHasSelection] = useState(false);
  const [bySentence, setBySentence] = useState(false);
  const [tool, setTool] = useState<Tool>("highlight");
  const size = useApp((s) => s.settings.passageSize);
  const latest = useRef({ marks, onMarks });
  useEffect(() => {
    latest.current = { marks, onMarks };
  });

  // Remember the last selection: on phones, tapping a button clears it.
  useEffect(() => {
    if (!onMarks) return;
    const read = (): Range[] => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed || !root.current) return [];
      const range = sel.getRangeAt(0);
      const out: Range[] = [];
      root.current.querySelectorAll<HTMLElement>("[data-ref]").forEach((el) => {
        if (!range.intersectsNode(el)) return;
        const before = document.createRange();
        before.selectNodeContents(el);
        const length = before.toString().length;
        let start = 0;
        let end = length;
        if (el.contains(range.startContainer)) {
          before.setEnd(range.startContainer, range.startOffset);
          start = before.toString().length;
        }
        if (el.contains(range.endContainer)) {
          before.selectNodeContents(el);
          before.setEnd(range.endContainer, range.endOffset);
          end = before.toString().length;
        }
        if (end > start) out.push({ ref: el.dataset.ref!, start, end });
      });
      return out;
    };
    const onChange = () => {
      const r = read();
      if (r.length) saved.current = r;
      setHasSelection(r.length > 0);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement).closest?.("input, textarea, select")) return;
      const t = TOOLS.find((x) => x.key === e.key.toUpperCase());
      const r = read();
      if (!t || r.length === 0) return;
      e.preventDefault();
      latest.current.onMarks?.(apply(latest.current.marks, t.id, r));
      window.getSelection()?.removeAllRanges();
    };
    document.addEventListener("selectionchange", onChange);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("selectionchange", onChange);
      document.removeEventListener("keydown", onKey);
    };
  }, [onMarks]);

  useEffect(() => {
    if (!evidence) return;
    const el = root.current?.querySelector<HTMLElement>(".mark-evidence");
    el?.scrollIntoView({ block: "center", behavior: "auto" });
    root.current?.focus({ preventScroll: true });
  }, [evidence]);

  const pressTool = (t: Tool) => {
    setTool(t);
    if (saved.current.length === 0 || !onMarks) return;
    onMarks(apply(marks, t, saved.current));
    saved.current = [];
    window.getSelection()?.removeAllRanges();
  };

  return (
    <div>
      {onMarks && (
        <div className="sticky top-[3.8rem] z-10 border-b border-line bg-panel px-4 py-2.5 lg:top-0">
          <div role="group" aria-label="Marking tools" className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {TOOLS.map((t) => (
              <button
                key={t.id}
                type="button"
                className="btn btn-small px-2.5 sm:px-3"
                aria-pressed={bySentence ? tool === t.id : undefined}
                aria-keyshortcuts={t.key}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => (bySentence ? setTool(t.id) : pressTool(t.id))}
              >
                {t.label}
              </button>
            ))}
            <button type="button" className="btn btn-small px-2.5 sm:px-3" aria-pressed={bySentence} onClick={() => { saved.current = []; setBySentence(!bySentence); }}>
              By sentence
            </button>
          </div>
          <p className="mt-1.5 text-sm text-dust">
            {bySentence
              ? "Tap a sentence, or move with Tab and press Enter."
              : hasSelection
                ? "Now press Highlight or Underline."
                : "Select some text first, then press a button."}
          </p>
        </div>
      )}
      <div ref={root} tabIndex={-1} role="group" aria-label={heading} data-size={size} className={`px-4 py-5 outline-none sm:px-6 ${serif ? "passage" : "text-lg"}`}>
        {blocks.map((b) => (
          <Block
            key={b.ref}
            block={b}
            marks={marks.filter((m) => m.ref === b.ref)}
            quote={evidence?.ref === b.ref ? evidence.quote : null}
            onSentence={
              onMarks && bySentence
                ? (start, end) => {
                    const all = marks.some((m) => m.ref === b.ref && m.style === tool && m.start <= start && m.end >= end);
                    onMarks(all ? clearRange(marks, b.ref, start, end) : apply(marks, tool, [{ ref: b.ref, start, end }]));
                  }
                : null
            }
          />
        ))}
      </div>
    </div>
  );
}

function Block({ block, marks, quote, onSentence }: {
  block: TextBlock;
  marks: TextMark[];
  quote: string | null;
  onSentence: ((start: number, end: number) => void) | null;
}) {
  const { text } = block;
  const sents = useMemo(() => sentences(text), [text]);
  const at = quote ? text.indexOf(quote) : -1;
  const ev = at >= 0 ? [{ start: at, end: at + quote!.length }] : [];
  const segs = segments(text.length, marks, ev, sents.flatMap((s) => [s.start, s.end]));
  const draw = (from: number, to: number) =>
    segs.filter((s) => s.start >= from && s.end <= to).map((s) => {
      const cls = [s.highlight && "mark-highlight", s.underline && "mark-underline", s.evidence && "mark-evidence"].filter(Boolean).join(" ");
      return cls ? <span key={s.start} className={cls}>{text.slice(s.start, s.end)}</span> : text.slice(s.start, s.end);
    });
  return (
    <div className="mb-5 grid grid-cols-[auto_1fr] gap-x-3 last:mb-0">
      <span className="min-w-5 font-sans font-bold text-yellow select-none">{block.label ?? ""}</span>
      <p data-ref={block.ref}>
        {onSentence
          ? sents.map((s, i) => (
              <span key={s.start}>
                {i > 0 && text.slice(sents[i - 1].end, s.start)}
                <span
                  role="button"
                  tabIndex={0}
                  className="cursor-pointer rounded-sm hover:bg-raised"
                  onClick={() => onSentence(s.start, s.end)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSentence(s.start, s.end);
                    }
                  }}
                >
                  {draw(s.start, s.end)}
                </span>
              </span>
            ))
          : draw(0, text.length)}
      </p>
    </div>
  );
}
