/** Spaced review for vocabulary (Leitner boxes). Pure. */
import { addDays, type Day } from "./dates";

export interface CardState {
  box: 1 | 2 | 3 | 4 | 5;
  due: Day;
  seen: number;
  known: number;
}

/** Days until the next review, by box. */
export const BOX_DAYS: Record<CardState["box"], number> = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 };

/** Known: up one box. Not known: back to box 1, due again today. */
export function grade(card: CardState | undefined, knew: boolean, today: Day): CardState {
  const seen = (card?.seen ?? 0) + 1;
  const known = (card?.known ?? 0) + (knew ? 1 : 0);
  if (!knew) return { box: 1, due: today, seen, known };
  const box = card ? (Math.min(5, card.box + 1) as CardState["box"]) : 2;
  return { box, due: addDays(today, BOX_DAYS[box]), seen, known };
}

/** Due cards first (oldest due date first), then new cards, up to `limit`. */
export function reviewQueue<T extends { id: string }>(
  words: T[],
  cards: Record<string, CardState>,
  today: Day,
  limit: number,
): T[] {
  const due = words
    .filter((w) => cards[w.id] && cards[w.id].due <= today)
    .sort((a, b) => cards[a.id].due.localeCompare(cards[b.id].due));
  const fresh = words.filter((w) => !cards[w.id]);
  return [...due, ...fresh].slice(0, limit);
}
