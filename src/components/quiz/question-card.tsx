/**
 * @file question-card.tsx
 * @description One question and its four options as an accessible radio group. Pre-submission only:
 * it receives question text and options, never the correct answer.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/quiz
 */
"use client";

import { Radio, RadioGroup } from "react-aria-components";
import type { QuestionView } from "@/lib/api/types";
import { optionLetter } from "@/lib/format";
import { cn } from "@/utils/cn";

/**
 * Shows a question with full-width option tiles.
 *
 * State is controlled: `selectedIndex` comes from the parent and changes are reported through
 * `onSelect`. Accessibility: a labelled radio group (arrow keys move and select, Tab leaves the
 * group); the selected tile has a filled letter badge, not only a colour change.
 *
 * @param question - text and options (no answer data exists on this type)
 * @param number - one-based position shown to the user
 * @param total - number of questions in the quiz
 * @param selectedIndex - the chosen option, or `undefined`
 * @param onSelect - called with the chosen option index (0–3)
 *
 * @example
 * <QuestionCard question={q} number={1} total={10} selectedIndex={answers[q.id]} onSelect={(i) => choose(q.id, i)} />
 */
export function QuestionCard({
  question,
  number,
  total,
  selectedIndex,
  onSelect,
}: {
  question: QuestionView;
  number: number;
  total: number;
  selectedIndex: number | undefined;
  onSelect: (index: number) => void;
}) {
  const headingId = `question-${question.id}`;
  return (
    <section aria-labelledby={headingId}>
      <p className="text-sm font-medium text-muted-foreground">
        Question {number} of {total}
      </p>
      <h2 id={headingId} className="mt-2 text-lg leading-7 font-medium text-title sm:text-xl sm:leading-8">
        {question.text}
      </h2>
      <RadioGroup
        aria-labelledby={headingId}
        // Activity can keep several quiz pages mounted; scope the group name to this question.
        name={`answer-${question.id}`}
        value={selectedIndex === undefined ? null : String(selectedIndex)}
        onChange={(value) => onSelect(Number(value))}
        className="mt-6 flex flex-col gap-3"
      >
        {question.options.map((option, index) => (
          <Radio
            key={index}
            value={String(index)}
            className={({ isSelected, isHovered, isFocusVisible }) =>
              cn(
                "group flex min-h-14 cursor-pointer items-center gap-4 rounded-xl border bg-background px-4 py-3 text-base transition-colors duration-150 outline-none",
                isSelected ? "border-primary bg-accent text-title" : "border-border text-foreground",
                isHovered && !isSelected && "border-input bg-muted/50",
                isFocusVisible && "outline-2 outline-offset-2 outline-ring",
              )
            }
          >
            {({ isSelected }) => (
              <>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-lg border text-sm font-semibold transition-colors",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-muted-foreground",
                  )}
                >
                  {optionLetter(index)}
                </span>
                <span className="flex-1 leading-6">{option}</span>
                <span className="sr-only">{isSelected ? "(selected)" : ""}</span>
              </>
            )}
          </Radio>
        ))}
      </RadioGroup>
    </section>
  );
}
