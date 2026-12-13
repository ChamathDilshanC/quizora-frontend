/**
 * @file quiz-config-form.tsx
 * @description Form for a new quiz: number of questions, difficulty, and an optional topic. Validates
 * against the backend limits before submitting.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/quiz
 */
"use client";

import { useId, useState, type FormEvent } from "react";
import { Label as AriaLabel } from "react-aria-components";
import { Button } from "@/components/tailgrids/button";
import { Input } from "@/components/tailgrids/input";
import { Label } from "@/components/tailgrids/label";
import { RadioGroup, RadioGroupItem } from "@/components/tailgrids/radio-input";
import { TextField } from "@/components/tailgrids/text-field";
import type { CreateQuizRequest, Difficulty } from "@/lib/api/types";

/** Backend limits for `questionCount` and `topic`. */
export const QUESTION_COUNT_OPTIONS = [5, 10, 15, 20] as const;
export const MAX_TOPIC_LENGTH = 200;

const DIFFICULTIES: Array<{ value: Difficulty; label: string; description: string }> = [
  { value: "EASY", label: "Easy", description: "Recall of key facts and definitions" },
  { value: "MEDIUM", label: "Medium", description: "Understanding and applying ideas" },
  { value: "HARD", label: "Hard", description: "Analysis and subtle distinctions" },
];

const tileClass =
  "w-full cursor-pointer items-start rounded-xl border border-border bg-background p-4 transition-colors hover:border-input data-[selected]:border-primary data-[selected]:bg-accent data-[focus-visible]:outline-2 data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-ring";

export type QuizConfig = Omit<CreateQuizRequest, "documentId">;

/**
 * Validates a quiz configuration.
 *
 * @returns an error message per invalid field (empty when valid)
 */
export function validateQuizConfig(config: QuizConfig): Partial<Record<keyof QuizConfig, string>> {
  const errors: Partial<Record<keyof QuizConfig, string>> = {};
  if (!Number.isInteger(config.questionCount) || config.questionCount < 1 || config.questionCount > 20) {
    errors.questionCount = "Choose between 1 and 20 questions.";
  }
  if (config.topic && config.topic.trim().length > MAX_TOPIC_LENGTH) {
    errors.topic = `Keep the topic under ${MAX_TOPIC_LENGTH} characters.`;
  }
  return errors;
}

/**
 * Controlled-on-submit quiz settings form (internal state, reported through `onSubmit`).
 *
 * Accessibility: both choices are radio groups (arrow keys move between options, the selection is
 * announced); the topic field has a visible label and helper text.
 *
 * @param onSubmit - receives the validated configuration; the topic is trimmed and omitted when empty
 * @param isPending - shows a busy submit button
 * @param isDisabled - disables the whole form
 */
export function QuizConfigForm({
  onSubmit,
  isPending,
  isDisabled,
}: {
  onSubmit: (config: QuizConfig) => void;
  isPending?: boolean;
  isDisabled?: boolean;
}) {
  const [questionCount, setQuestionCount] = useState("10");
  const [difficulty, setDifficulty] = useState<Difficulty>("MEDIUM");
  const [topic, setTopic] = useState("");
  const [errors, setErrors] = useState<ReturnType<typeof validateQuizConfig>>({});
  const topicHelpId = useId();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedTopic = topic.trim();
    const config: QuizConfig = {
      questionCount: Number(questionCount),
      difficulty,
      ...(trimmedTopic ? { topic: trimmedTopic } : {}),
    };
    const found = validateQuizConfig(config);
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit(config);
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-8">
      <RadioGroup
        value={questionCount}
        onChange={setQuestionCount}
        isDisabled={isDisabled}
        isInvalid={Boolean(errors.questionCount)}
        orientation="horizontal"
        className="gap-3"
      >
        <AriaLabel className="text-sm font-medium text-title">Number of questions</AriaLabel>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {QUESTION_COUNT_OPTIONS.map((count) => (
            <RadioGroupItem key={count} value={String(count)} className={`${tileClass} items-center`}>
              <span className="text-sm font-medium text-title">{count} questions</span>
            </RadioGroupItem>
          ))}
        </div>
        {errors.questionCount ? <p className="text-sm text-destructive">{errors.questionCount}</p> : null}
        <p className="text-sm text-muted-foreground">Short documents may support fewer questions than you ask for.</p>
      </RadioGroup>

      <RadioGroup
        value={difficulty}
        onChange={(value) => setDifficulty(value as Difficulty)}
        isDisabled={isDisabled}
        className="gap-3"
      >
        <AriaLabel className="text-sm font-medium text-title">Difficulty</AriaLabel>
        <div className="grid gap-3 sm:grid-cols-3">
          {DIFFICULTIES.map((option) => (
            <RadioGroupItem key={option.value} value={option.value} className={tileClass}>
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-medium text-title">{option.label}</span>
                <span className="text-xs text-muted-foreground">{option.description}</span>
              </span>
            </RadioGroupItem>
          ))}
        </div>
      </RadioGroup>

      <TextField
        value={topic}
        onChange={setTopic}
        isDisabled={isDisabled}
        isInvalid={Boolean(errors.topic)}
        maxLength={MAX_TOPIC_LENGTH}
      >
        <Label className="font-medium text-title">
          Topic <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input placeholder="e.g. photosynthesis, the French Revolution, binary search" aria-describedby={topicHelpId} />
        <p id={topicHelpId} className={errors.topic ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>
          {errors.topic ??
            "Questions will come from the passages most related to this topic. Leave empty to cover the whole document."}
        </p>
      </TextField>

      <div>
        <Button type="submit" isPending={isPending} isDisabled={isDisabled}>
          {isPending ? "Starting…" : "Generate quiz"}
        </Button>
      </div>
    </form>
  );
}
