/**
 * @file quizzes-view.tsx
 * @description Every quiz the user has generated, across documents, newest first.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module app/(app)/quizzes
 */
"use client";

import { QuestionMarkCircle } from "@tailgrids/icons";
import { useMemo, useState } from "react";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/feedback/states";
import { Pager } from "@/components/feedback/pager";
import { PageHeader } from "@/components/layout/page-header";
import { QuizListItem } from "@/components/quiz/quiz-list-item";
import { LinkButton } from "@/components/tailgrids/button";
import { MAX_PAGE_SIZE } from "@/lib/api/endpoints";
import { useDocuments, useQuizzes } from "@/lib/queries";

const PAGE_SIZE = 10;

export function QuizzesView() {
  const [page, setPage] = useState(0);
  const quizzes = useQuizzes(page, PAGE_SIZE);
  // Quiz summaries carry only the document ID. Titles come from the newest documents; a quiz of an
  // older document falls back to a generic label rather than issuing one request per row.
  const documents = useDocuments(0, MAX_PAGE_SIZE);
  const titles = useMemo(
    () => new Map((documents.data?.items ?? []).map((d) => [d.id, d.title])),
    [documents.data?.items],
  );

  return (
    <>
      <PageHeader
        title="Quizzes"
        description="Every quiz you've generated. Start one, follow its progress, or retry a failed one."
        actions={
          <LinkButton href="/documents" size="sm" appearance="outline">
            Choose a document
          </LinkButton>
        }
      />
      {quizzes.isPending ? (
        <ListSkeleton rows={5} label="Loading quizzes" />
      ) : quizzes.isError ? (
        <ErrorState error={quizzes.error} title="Couldn't load your quizzes" onRetry={() => void quizzes.refetch()} />
      ) : quizzes.data.total === 0 ? (
        <EmptyState
          icon={<QuestionMarkCircle />}
          title="No quizzes yet"
          description="Open a processed document and generate a quiz from it."
          action={
            <LinkButton href="/documents" size="sm">
              Go to documents
            </LinkButton>
          }
        />
      ) : (
        <>
          <ul className="divide-y divide-border rounded-xl border border-border" aria-busy={quizzes.isPlaceholderData}>
            {quizzes.data.items.map((quiz) => (
              <QuizListItem key={quiz.id} quiz={quiz} documentTitle={titles.get(quiz.documentId) ?? "Document"} />
            ))}
          </ul>
          <Pager page={page} size={PAGE_SIZE} total={quizzes.data.total} onPageChange={setPage} />
        </>
      )}
    </>
  );
}
