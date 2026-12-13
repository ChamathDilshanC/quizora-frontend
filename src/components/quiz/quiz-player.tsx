/**
 * @file quiz-player.tsx
 * @description Takes a READY quiz one question at a time and submits the answers for server-side
 * scoring. Answers are kept per tab (see lib/quiz-draft) until the attempt is stored.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/quiz
 */
"use client";

import { ArrowLeft, ArrowRight, Send1 } from "@tailgrids/icons";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/tailgrids/alert-dialog";
import { Button } from "@/components/tailgrids/button";
import type { QuestionView, QuizSummary } from "@/lib/api/types";
import { notify } from "@/lib/notify";
import { useSubmitAttempt } from "@/lib/queries";
import { clearDraft, emptyDraft, loadDraft, saveDraft, toSubmission, type QuizDraft } from "@/lib/quiz-draft";
import { QuestionCard } from "./question-card";
import { QuestionNavigator } from "./question-navigator";

const OPTION_KEYS: Record<string, number> = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };

function isTypingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

/**
 * Quiz player.
 *
 * Side effects: reads and writes the tab's draft in `sessionStorage`; listens for keyboard shortcuts
 * (1–4 or A–D choose an option, ←/→ move between questions); submits the attempt and navigates to
 * the results. The idempotency key in the draft makes a retried submission safe.
 *
 * @param quiz - the READY quiz
 * @param questions - its questions, without answers
 * @param onProgressChange - reports answered count for the page header
 */
export function QuizPlayer({
  quiz,
  questions,
  onProgressChange,
}: {
  quiz: QuizSummary;
  questions: QuestionView[];
  onProgressChange?: (answered: number, currentIndex: number) => void;
}) {
  const router = useRouter();
  const questionIds = useMemo(() => questions.map((q) => q.id), [questions]);
  const [draft, setDraft] = useState<QuizDraft>(() => loadDraft(quiz.id, questionIds));
  const [isConfirmOpen, setConfirmOpen] = useState(false);
  const submit = useSubmitAttempt(quiz.id);

  useEffect(() => saveDraft(quiz.id, draft), [quiz.id, draft]);

  const answered = useMemo(() => new Set(Object.keys(draft.answers)), [draft.answers]);
  const unansweredCount = questions.length - answered.size;
  const index = Math.min(draft.currentIndex, questions.length - 1);
  const question = questions[index];
  const isLast = index === questions.length - 1;

  useEffect(() => onProgressChange?.(answered.size, index), [answered.size, index, onProgressChange]);

  const choose = useCallback(
    (questionId: string, option: number) =>
      setDraft((previous) => ({ ...previous, answers: { ...previous.answers, [questionId]: option } })),
    [],
  );
  const goTo = useCallback(
    (next: number) =>
      setDraft((previous) => ({ ...previous, currentIndex: Math.min(Math.max(next, 0), questions.length - 1) })),
    [questions.length],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // Ignore keys another control already handled (radio arrows), typing, modifiers and open dialogs.
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || isConfirmOpen) return;
      if (isTypingTarget(event.target)) return;
      const option = OPTION_KEYS[event.key.toLowerCase()];
      if (option !== undefined && option < question.options.length) {
        event.preventDefault();
        choose(question.id, option);
      } else if (event.key === "ArrowRight" && !isLast) {
        event.preventDefault();
        goTo(index + 1);
      } else if (event.key === "ArrowLeft" && index > 0) {
        event.preventDefault();
        goTo(index - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [choose, goTo, index, isLast, isConfirmOpen, question]);

  const send = () => {
    submit.mutate(
      { body: toSubmission(questionIds, draft.answers), idempotencyKey: draft.idempotencyKey },
      {
        onSuccess: (review) => {
          // The stored attempt is final; the next visit to this quiz starts a fresh attempt.
          clearDraft(quiz.id);
          setDraft(emptyDraft());
          setConfirmOpen(false);
          notify.success("Quiz submitted", `You scored ${review.attempt.score} of ${review.attempt.total}.`);
          router.replace(`/attempts/${review.attempt.id}`);
        },
        onError: (error) => {
          setConfirmOpen(false);
          // The draft (and its idempotency key) is kept, so trying again cannot create a second attempt.
          notify.error("Couldn't submit your answers", error);
        },
      },
    );
  };

  return (
    <div className="flex flex-col gap-8">
      <QuestionCard
        key={question.id}
        question={question}
        number={index + 1}
        total={questions.length}
        selectedIndex={draft.answers[question.id]}
        onSelect={(option) => choose(question.id, option)}
      />

      <div className="flex items-center justify-between gap-3 border-t border-border pt-6">
        <Button appearance="outline" size="sm" isDisabled={index === 0} onPress={() => goTo(index - 1)}>
          <ArrowLeft aria-hidden="true" />
          Previous
        </Button>
        {isLast ? (
          <Button size="sm" onPress={() => setConfirmOpen(true)}>
            Review and submit
            <Send1 aria-hidden="true" />
          </Button>
        ) : (
          <Button size="sm" onPress={() => goTo(index + 1)}>
            Next
            <ArrowRight aria-hidden="true" />
          </Button>
        )}
      </div>

      <section aria-labelledby="overview-heading" className="rounded-2xl border border-border bg-muted/40 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="overview-heading" className="text-sm font-semibold text-title">
            {answered.size} of {questions.length} answered
          </h2>
          <Button size="xs" appearance="outline" className="h-8 px-3" onPress={() => setConfirmOpen(true)}>
            Submit quiz
          </Button>
        </div>
        <QuestionNavigator questionIds={questionIds} answered={answered} currentIndex={index} onJump={goTo} />
        <p className="mt-4 hidden text-xs text-muted-foreground sm:block">
          Shortcuts: <kbd className="rounded border border-border bg-background px-1 font-mono">1</kbd>–
          <kbd className="rounded border border-border bg-background px-1 font-mono">4</kbd> choose an answer,{" "}
          <kbd className="rounded border border-border bg-background px-1 font-mono">←</kbd>{" "}
          <kbd className="rounded border border-border bg-background px-1 font-mono">→</kbd> move between questions.
        </p>
      </section>

      <AlertDialog isOpen={isConfirmOpen} onOpenChange={setConfirmOpen} isDismissable={!submit.isPending}>
        <AlertDialogHeader>
          <AlertDialogTitle>Submit your answers?</AlertDialogTitle>
          <AlertDialogDescription>
            {unansweredCount === 0
              ? "You've answered every question. Once submitted, your answers can't be changed."
              : `${unansweredCount} question${unansweredCount === 1 ? " is" : "s are"} unanswered and will count as incorrect. Once submitted, your answers can't be changed.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel isDisabled={submit.isPending}>Keep answering</AlertDialogCancel>
          <Button isPending={submit.isPending} onPress={send}>
            Submit answers
          </Button>
        </AlertDialogFooter>
      </AlertDialog>
    </div>
  );
}
