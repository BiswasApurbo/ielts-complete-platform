"use client";
import type { Drill, ListeningScript } from "@/lib/types";
import { AudioPlayer } from "./AudioPlayer";
import { DrillRunner } from "./DrillRunner";

export function ListeningRunner({ script, drills, draftKey, minutes, fullSet, next }: {
  script: ListeningScript;
  drills: Drill[];
  draftKey: string;
  minutes: number;
  fullSet?: boolean;
  next?: { href: string; label: string } | null;
}) {
  const ids = new Set(drills.map((d) => d.id));
  const segments = script.segments.filter((s) => s.drillIds.some((id) => ids.has(id)));
  const names = Object.fromEntries(script.speakers.map((s) => [s.id, s.name]));
  const blocks = segments.flatMap((s) => s.lines.map((l) => ({ ref: l.id, label: names[l.speaker], text: l.text })));
  return (
    <DrillRunner
      drills={drills}
      blocks={blocks}
      sourceTitle={script.title}
      sourceSubtitle={script.context}
      draftKey={draftKey}
      minutes={minutes}
      fullSet={fullSet}
      next={next}
      audio={({ submitted, readTranscript }) => (
        <AudioPlayer script={script} segments={segments} submitted={submitted} onTranscript={readTranscript} />
      )}
    />
  );
}
