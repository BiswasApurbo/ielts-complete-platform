import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Figure } from "@/components/figures/Figure";
import { SampleAnswer } from "@/components/SampleAnswer";
import { PageHeader } from "@/components/ui";
import { WritingDesk } from "@/components/WritingDesk";
import { getWritingTask, WRITING_TASKS } from "@/content/writing";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => WRITING_TASKS.map((t) => ({ id: t.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getWritingTask((await params).id)?.title ?? "Writing" };
}

export default async function TaskPage({ params }: Props) {
  const task = getWritingTask((await params).id);
  if (!task) notFound();
  return (
    <>
      <PageHeader title={task.title} back={{ href: "/writing", label: "Writing" }} />
      <section aria-label="Question" className="mb-8">
        <p className="max-w-[70ch] text-xl leading-relaxed whitespace-pre-line">{task.prompt}</p>
        <p className="mt-2 text-dust">Exam goal: about {task.minutes} minutes.</p>
      </section>
      {task.figure && <div className="mb-10 max-w-5xl"><Figure figure={task.figure} /></div>}
      <WritingDesk key={task.id} task={task} />
      <SampleAnswer key={`${task.id}-sample`} task={task} />
    </>
  );
}
