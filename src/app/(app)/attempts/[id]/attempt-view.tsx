/**
 * @file attempt-view.tsx
 * @description Results of a submitted attempt: score summary, retake action, and a review of every
 * question (filterable to mistakes) with explanations and source passages.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module app/(app)/attempts/[id]
 */
"use client";

import { CheckCircle1, Reload, Target3, XmarkCircle } from "@tailgrids/icons";
import { useParams } from "next/navigation";
import { useMemo, useState, type Key } from "react";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/feedback/states";
import { PageHeader } from "@/components/layout/page-header";
import { AnswerReview } from "@/components/results/answer-review";
import { ScoreRing } from "@/components/results/score";
import { LinkButton } from "@/components/tailgrids/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/tailgrids/tabs";
import { ApiError } from "@/lib/api/client";
import type { ReviewedQuestion } from "@/lib/api/types";
import { formatDateTime, scorePercent } from "@/lib/format";
import { useAttempt } from "@/lib/queries";

type Filter = "all" | "incorrect" | "correct";

function headline(percent: number): string {
  if (percent === 100) return "Perfect score!";
  if (percent >= 80) return "Great work.";
  if (percent >= 50) return "Good effort — review the misses below.";
  return "Keep practising — the explanations below will help.";
}

function ReviewList({ items, numbers }: { items: ReviewedQuestion[]; numbers: Map<string, number> }) {
  if (items.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">No questions in this view.</p>;
  }
  return (
    <div className="flex flex-col gap-4">
      {items.map((item) => (
        <AnswerReview key={item.questionId} item={item} number={numbers.get(item.questionId) ?? 0} />
      ))}
    </div>
  );
}

export function AttemptView() {
  const { id } = useParams<{ id: string }>();
  const attempt = useAttempt(id);
  const [filter, setFilter] = useState<Filter>("all");

  const ordered = useMemo(
    () => [...(attempt.data?.questions ?? [])].sort((a, b) => a.position - b.position),
    [attempt.data?.questions],
  );
  const numbers = useMemo(() => new Map(ordered.map((q, index) => [q.questionId, index + 1])), [ordered]);

  if (attempt.isPending) return <PageSkeleton label="Loading results" />;
  if (attempt.isError) {
    return attempt.error instanceof ApiError && attempt.error.isNotFound ? (
      <EmptyState
        icon={<Target3 />}
        title="Result not found"
        description="This attempt doesn't exist or isn't yours."
        action={
          <LinkButton href="/history" size="sm">
            Go to history
          </LinkButton>
        }
      />
    ) : (
      <ErrorState error={attempt.error} title="Couldn't load these results" onRetry={() => void attempt.refetch()} />
    );
  }

  const { attempt: summary } = attempt.data;
  const percent = scorePercent(summary.score, summary.total);
  const incorrect = ordered.filter((q) => !q.correct);
  const correct = ordered.filter((q) => q.correct);
  const unanswered = ordered.filter((q) => q.selectedIndex === null).length;

  return (
    <>
      <PageHeader
        title="Your results"
        crumbs={[{ label: "History", href: "/history" }, { label: summary.documentTitle }]}
        description={
          <>
            <span className="font-medium text-title">{summary.documentTitle}</span>
            {summary.topic ? ` · Topic: ${summary.topic}` : ""} · Submitted {formatDateTime(summary.submittedAt)}
          </>
        }
      />

      <section
        aria-label="Score"
        className="flex flex-col items-center gap-6 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:p-8"
      >
        <ScoreRing score={summary.score} total={summary.total} />
        <div className="flex-1 text-center sm:text-left">
          <p className="text-xl font-semibold text-title" role="status">
            {headline(percent)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            You answered {summary.score} of {summary.total} questions correctly
            {unanswered > 0 ? ` (${unanswered} left unanswered)` : ""}.
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-4 text-sm sm:justify-start">
            <span className="inline-flex items-center gap-1.5 text-success">
              <CheckCircle1 aria-hidden="true" className="size-4" />
              {correct.length} correct
            </span>
            <span className="inline-flex items-center gap-1.5 text-destructive">
              <XmarkCircle aria-hidden="true" className="size-4" />
              {incorrect.length} incorrect
            </span>
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-2 sm:justify-start">
            <LinkButton href={`/quizzes/${summary.quizId}`} size="sm">
              <Reload aria-hidden="true" className="size-4" />
              Retake quiz
            </LinkButton>
            <LinkButton href={`/documents/${summary.documentId}`} size="sm" appearance="outline">
              Back to document
            </LinkButton>
          </div>
        </div>
      </section>

      <section aria-labelledby="review-heading" className="mt-10">
        <h2 id="review-heading" className="mb-4 text-lg font-semibold text-title">
          Review answers
        </h2>
        <Tabs
          variant="line"
          selectedKey={filter}
          onSelectionChange={(key: Key) => setFilter(key as Filter)}
          className="rounded-none border-0 data-[orientation=horizontal]:px-0"
        >
          <TabsList aria-label="Filter questions">
            <TabsTrigger id="all">All ({ordered.length})</TabsTrigger>
            <TabsTrigger id="incorrect">To review ({incorrect.length})</TabsTrigger>
            <TabsTrigger id="correct">Correct ({correct.length})</TabsTrigger>
          </TabsList>
          <TabsContent id="all" className="px-0">
            <ReviewList items={ordered} numbers={numbers} />
          </TabsContent>
          <TabsContent id="incorrect" className="px-0">
            <ReviewList items={incorrect} numbers={numbers} />
          </TabsContent>
          <TabsContent id="correct" className="px-0">
            <ReviewList items={correct} numbers={numbers} />
          </TabsContent>
        </Tabs>
      </section>
    </>
  );
}
