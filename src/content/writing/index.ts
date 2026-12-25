import type { WritingTask } from "@/lib/types";
import { TASK1 } from "./task1";
import { TASK2 } from "./task2";

export const WRITING_TASKS: WritingTask[] = [...TASK1, ...TASK2];

export function getWritingTask(id: string): WritingTask | undefined {
  return WRITING_TASKS.find((task) => task.id === id);
}
