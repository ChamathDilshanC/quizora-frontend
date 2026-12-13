/**
 * @file quiz-view.tsx
 * @description The quiz page: a minimal header (exit, title, progress) and, depending on status,
 * generation progress, a failure with retry, or the quiz player.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module app/(focus)/quizzes/[id]
 */
"use client";

import { ArrowLeft, QuestionMarkCircle, Reload } from "@tailgrids/icons";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/feedback/states";
import { QuizPlayer } from "@/components/quiz/quiz-player";
import { JobProgress } from "@/components/status/job-progress";
import { Alert, AlertContent, AlertDescription, AlertIndicator, AlertTitle } from "@/components/tailgrids/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/tailgrids/alert-dialog";
import { Button, LinkButton } from "@/components/tailgrids/button";
import { ApiError } from "@/lib/api/client";
import type { QuizStatus } from "@/lib/api/types";
import { DIFFICULTY_LABELS } from "@/lib/format";
import { notify } from "@/lib/notify";
import { isQuizPending, useDocument, useQuiz, useRetryQuiz } from "@/lib/queries";

function FocusHeader({
  title,
  subtitle,
  progress,
  onExit,
}: {
  title: string;
  subtitle?: string;
  progress?: { answered: number; total: number; current: number };
  onExit: () => void;
}) {
  const percent = progress && progress.total > 0 ? (progress.answered / progress.total) * 100 : 0;
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-14 max-w-3xl items-center gap-3 px-4 sm:px-6">
        <Button variant="ghost" size="xs" className="-ml-2 h-9 px-2.5" onPress={onExit}>
          <ArrowLeft aria-hidden="true" className="size-4" />
          Exit
        </Button>
        <div className="min-w-0 flex-1 text-center">
          <p className="truncate text-sm font-semibold text-title">{title}</p>
          {subtitle ? <p className="truncate text-xs text-muted-foreground">{subtitle}</p> : null}
        </div>
        <p className="w-16 text-right text-xs text-muted-foreground tabular-nums" aria-live="polite">
          {progress ? `${progress.current} / ${progress.total}` : ""}
        </p>
      </div>
      {progress ? (
        <div
          className="h-0.5 bg-muted"
          role="progressbar"
          aria-label="Questions answered"
          aria-valuemin={0}
          aria-valuemax={progress.total}
          aria-valuenow={progress.answered}
        >
          <div
            className="h-full bg-primary transition-[width] duration-200 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>
      ) : null}
    </header>
  );
}

export function QuizView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const quiz = useQuiz(id);
  const documentId = quiz.data?.quiz.documentId;
  const document = useDocument(documentId ?? "");
  const retry = useRetryQuiz();
  const [progress, setProgress] = useState<{ answered: number; current: number } | null>(null);
  const [isExitOpen, setExitOpen] = useState(false);
  const previousStatus = useRef<QuizStatus | undefined>(undefined);

  // Never return to this page with the exit dialog already open.
  useLayoutEffect(() => () => setExitOpen(false), []);

  const status = quiz.data?.quiz.status;
  useEffect(() => {
    const before = previousStatus.current;
    previousStatus.current = status;
    if (before === "GENERATING" && status === "READY") notify.success("Your quiz is ready", "Good luck!");
    if (before === "GENERATING" && status === "FAILED")
      notify.error("Quiz generation failed", quiz.data?.quiz.failureReason ?? undefined);
  }, [status, quiz.data?.quiz.failureReason]);

  const onProgressChange = useCallback((answered: number, currentIndex: number) => {
    setProgress({ answered, current: currentIndex + 1 });
  }, []);

  const exitHref = documentId ? `/documents/${documentId}` : "/quizzes";
  const exit = () => {
    if (status === "READY" && (progress?.answered ?? 0) > 0) setExitOpen(true);
    else router.push(exitHref);
  };

  const documentTitle = documentId && document.data ? document.data.title : "Quiz";
  const detail = quiz.data;
  const subtitle = detail
    ? [detail.quiz.topic ? `Topic: ${detail.quiz.topic}` : null, DIFFICULTY_LABELS[detail.quiz.difficulty]]
        .filter(Boolean)
        .join(" · ")
    : undefined;

  let body: React.ReactNode;
  if (quiz.isPending) {
    body = <PageSkeleton label="Loading quiz" />;
  } else if (quiz.isError) {
    body =
      quiz.error instanceof ApiError && quiz.error.isNotFound ? (
        <EmptyState
          icon={<QuestionMarkCircle />}
          title="Quiz not found"
          description="It may have been removed, or the link is wrong."
          action={
            <LinkButton href="/quizzes" size="sm">
              Back to quizzes
            </LinkButton>
          }
        />
      ) : (
        <ErrorState error={quiz.error} title="Couldn't load this quiz" onRetry={() => void quiz.refetch()} />
      );
  } else if (isQuizPending(quiz.data.quiz.status)) {
    body = (
      <JobProgress
        title="Writing your questions"
        stage={quiz.data.stage}
        percent={quiz.data.percent}
        hint="We pick passages from your document, write questions from them, and check every question before it's shown. This page updates by itself."
      />
    );
  } else if (quiz.data.quiz.status === "FAILED") {
    body = (
      <Alert variant="destructive" className="max-w-none">
        <AlertIndicator />
        <AlertContent>
          <AlertTitle level={1}>We couldn&apos;t generate this quiz</AlertTitle>
          <AlertDescription>
            {quiz.data.quiz.failureReason ?? "Something went wrong while writing the questions."} You can try again; a
            retry counts as one quiz generation for today.
          </AlertDescription>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              size="xs"
              isPending={retry.isPending}
              onPress={() =>
                retry.mutate(id, {
                  onSuccess: () => {
                    previousStatus.current = "GENERATING";
                    notify.info("Generating again");
                  },
                  onError: (error) => notify.error("Couldn't retry", error),
                })
              }
            >
              <Reload aria-hidden="true" className="size-4" />
              Try again
            </Button>
            <LinkButton href={exitHref} size="xs" appearance="outline">
              Back to document
            </LinkButton>
          </div>
        </AlertContent>
      </Alert>
    );
  } else if (quiz.data.questions.length === 0) {
    body = (
      <EmptyState
        icon={<QuestionMarkCircle />}
        title="No questions in this quiz"
        description="The document didn't support any valid questions. Try a broader topic or a longer document."
        action={
          <LinkButton href={exitHref} size="sm">
            Back to document
          </LinkButton>
        }
      />
    );
  } else {
    body = (
      <>
        <h1 className="sr-only">Quiz: {documentTitle}</h1>
        <QuizPlayer quiz={quiz.data.quiz} questions={quiz.data.questions} onProgressChange={onProgressChange} />
      </>
    );
  }

  const isPlaying = quiz.isSuccess && quiz.data.quiz.status === "READY" && quiz.data.questions.length > 0;

  return (
    <div className="flex min-h-dvh flex-col">
      <FocusHeader
        title={documentTitle}
        subtitle={subtitle}
        progress={isPlaying && progress ? { ...progress, total: quiz.data.questions.length } : undefined}
        onExit={exit}
      />
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 outline-none sm:px-6 sm:py-12">
        {body}
      </main>

      <AlertDialog isOpen={isExitOpen} onOpenChange={setExitOpen}>
        <AlertDialogHeader>
          <AlertDialogTitle>Leave this quiz?</AlertDialogTitle>
          <AlertDialogDescription>
            Your answers stay saved in this browser tab, so you can come back and finish. Nothing is scored until you
            submit.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep going</AlertDialogCancel>
          <Button
            variant="destructive"
            onPress={() => {
              setExitOpen(false);
              router.push(exitHref);
            }}
          >
            Leave quiz
          </Button>
        </AlertDialogFooter>
      </AlertDialog>
    </div>
  );
}
