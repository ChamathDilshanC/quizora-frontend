/**
 * @file question-navigator.tsx
 * @description Grid of numbered buttons for jumping between questions, showing which are answered.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/quiz
 */
"use client";

import { cn } from "@/utils/cn";

/**
 * @param questionIds - quiz question IDs in order
 * @param answered - IDs that have an answer
 * @param currentIndex - zero-based index on screen
 * @param onJump - receives the chosen zero-based index
 *
 * Accessibility: each button's name states its number and whether it is answered; the current one
 * has `aria-current="step"`. Answered is shown by a filled style and by text, not by colour alone.
 */
export function QuestionNavigator({
  questionIds,
  answered,
  currentIndex,
  onJump,
}: {
  questionIds: readonly string[];
  answered: ReadonlySet<string>;
  currentIndex: number;
  onJump: (index: number) => void;
}) {
  return (
    <nav aria-label="Questions">
      <ol className="flex flex-wrap gap-2">
        {questionIds.map((id, index) => {
          const isAnswered = answered.has(id);
          const isCurrent = index === currentIndex;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onJump(index)}
                aria-current={isCurrent ? "step" : undefined}
                aria-label={`Question ${index + 1}, ${isAnswered ? "answered" : "not answered"}`}
                className={cn(
                  "flex size-10 items-center justify-center rounded-lg border text-sm font-medium tabular-nums transition-colors",
                  isAnswered
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted",
                  isCurrent && "ring-2 ring-primary ring-offset-2 ring-offset-background",
                )}
              >
                {index + 1}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
