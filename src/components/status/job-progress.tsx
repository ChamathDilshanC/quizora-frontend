/**
 * @file job-progress.tsx
 * @description Progress panel for background work (document processing, quiz generation): the
 * current stage in words, a progress bar, and a polite live announcement for screen readers.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/status
 */
"use client";

import { Spinner } from "@/components/tailgrids/spinner";
import { Progress, ProgressIndicator, ProgressTrack, ProgressValue } from "@/components/tailgrids/progress";

/** Backend stage names that are internal status values rather than user-facing text. */
const STAGE_TEXT: Record<string, string> = {
  UPLOADED: "Waiting in the queue",
  PROCESSING: "Starting",
  GENERATING: "Waiting in the queue",
};

/** Turns a backend stage into display text. */
export function stageText(stage: string | undefined): string {
  if (!stage) return "Working";
  return STAGE_TEXT[stage] ?? stage;
}

/**
 * @param title - what is happening, e.g. "Processing your document"
 * @param stage - stage reported by the backend
 * @param percent - 0–100
 * @param hint - what happens next
 */
export function JobProgress({
  title,
  stage,
  percent,
  hint,
}: {
  title: string;
  stage: string | undefined;
  percent: number;
  hint?: string;
}) {
  const text = stageText(stage);
  return (
    <section aria-label={title} className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <Spinner size="sm" aria-label={title} />
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-title">{title}</h2>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {text}…
          </p>
        </div>
      </div>
      <Progress
        value={Math.max(0, Math.min(100, percent))}
        className="mt-5 max-w-none"
        aria-label={`${title}: ${text}`}
      >
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
        <ProgressValue className="ml-auto text-xs text-muted-foreground" />
      </Progress>
      {hint ? <p className="mt-4 text-xs text-muted-foreground">{hint}</p> : null}
    </section>
  );
}
