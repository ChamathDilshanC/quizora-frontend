/**
 * @file score.tsx
 * @description Score displays: a compact pill for lists and a ring for the results summary. Both
 * show the numbers as text; colour only reinforces them.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/results
 */
import { scorePercent } from "@/lib/format";
import { cn } from "@/utils/cn";

/** Score band used for colour: ≥ 80 % strong, ≥ 50 % fair, otherwise weak. */
export function scoreTone(percent: number): "success" | "warning" | "destructive" {
  if (percent >= 80) return "success";
  if (percent >= 50) return "warning";
  return "destructive";
}

const PILL_TONES = {
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  destructive: "bg-destructive/10 text-destructive",
} as const;

/** "7/10 · 70%" in a tinted pill. */
export function ScorePill({ score, total, className }: { score: number; total: number; className?: string }) {
  const percent = scorePercent(score, total);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums",
        PILL_TONES[scoreTone(percent)],
        className,
      )}
    >
      <span>
        {score}/{total}
      </span>
      <span aria-hidden="true">·</span>
      <span>{percent}%</span>
    </span>
  );
}

const RING_TONES = { success: "text-success", warning: "text-warning", destructive: "text-destructive" } as const;

/**
 * Circular progress ring with the percentage in the middle.
 *
 * @param score - correct answers
 * @param total - questions in the attempt
 */
export function ScoreRing({ score, total }: { score: number; total: number }) {
  const percent = scorePercent(score, total);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="relative size-36 shrink-0">
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={radius} fill="none" strokeWidth="10" className="stroke-muted" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          stroke="currentColor"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - percent / 100)}
          className={cn("transition-[stroke-dashoffset] duration-700 ease-out", RING_TONES[scoreTone(percent)])}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold tracking-tight text-title tabular-nums">{percent}%</span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {score} of {total}
        </span>
      </div>
    </div>
  );
}
