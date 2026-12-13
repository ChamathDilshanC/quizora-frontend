/**
 * @file quiz-list-item.tsx
 * @description One quiz in a list: settings, status, and the next action (start, follow progress, or
 * retry a failed generation).
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/quiz
 */
"use client";

import { Play, Reload } from "@tailgrids/icons";
import Link from "next/link";
import { StatusBadge } from "@/components/status/status-badge";
import { Button, LinkButton } from "@/components/tailgrids/button";
import type { QuizSummary } from "@/lib/api/types";
import { DIFFICULTY_LABELS, formatRelative } from "@/lib/format";
import { notify } from "@/lib/notify";
import { useRetryQuiz } from "@/lib/queries";

function questionCountLabel(quiz: QuizSummary): string {
  if (quiz.status !== "READY") return `${quiz.requestedCount} questions requested`;
  // The document may have supported fewer valid questions than requested.
  return quiz.questionCount === quiz.requestedCount
    ? `${quiz.questionCount} questions`
    : `${quiz.questionCount} of ${quiz.requestedCount} questions`;
}

/**
 * @param quiz - the quiz to show
 * @param documentTitle - shown as a link to the document when given (used on the all-quizzes list)
 */
export function QuizListItem({ quiz, documentTitle }: { quiz: QuizSummary; documentTitle?: string }) {
  const retry = useRetryQuiz();
  const title = quiz.topic ? `Topic: ${quiz.topic}` : "Whole document";

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:flex-nowrap sm:px-5">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-title">
          {quiz.status === "READY" ? (
            <Link href={`/quizzes/${quiz.id}`} className="rounded-sm hover:underline">
              {title}
            </Link>
          ) : (
            title
          )}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {documentTitle ? (
            <>
              <Link href={`/documents/${quiz.documentId}`} className="rounded-sm hover:text-title hover:underline">
                {documentTitle}
              </Link>
              {" · "}
            </>
          ) : null}
          {DIFFICULTY_LABELS[quiz.difficulty]} · {questionCountLabel(quiz)} · {formatRelative(quiz.createdAt)}
        </p>
        {quiz.status === "FAILED" && quiz.failureReason ? (
          <p className="mt-1 text-xs text-destructive">{quiz.failureReason}</p>
        ) : null}
      </div>
      <div className="flex items-center gap-3">
        <StatusBadge status={quiz.status} />
        {quiz.status === "READY" ? (
          <LinkButton href={`/quizzes/${quiz.id}`} size="xs" className="h-8 px-3">
            <Play aria-hidden="true" className="size-4" />
            Start
          </LinkButton>
        ) : quiz.status === "FAILED" ? (
          <Button
            size="xs"
            appearance="outline"
            className="h-8 px-3"
            isPending={retry.isPending}
            onPress={() =>
              retry.mutate(quiz.id, {
                onSuccess: () => notify.info("Generating again", "We'll have your quiz ready shortly."),
                onError: (error) => notify.error("Couldn't retry the quiz", error),
              })
            }
          >
            <Reload aria-hidden="true" className="size-4" />
            Retry
          </Button>
        ) : (
          <LinkButton href={`/quizzes/${quiz.id}`} size="xs" appearance="outline" className="h-8 px-3">
            View progress
          </LinkButton>
        )}
      </div>
    </li>
  );
}
