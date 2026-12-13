/**
 * @file new-quiz-view.tsx
 * @description Configure and start a quiz for a READY document. Generation runs in the background;
 * the user is taken to the quiz page, which shows progress until the questions are ready.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module app/(app)/documents/[id]/quiz/new
 */
"use client";

import { useParams, useRouter } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { ErrorState, PageSkeleton } from "@/components/feedback/states";
import { PageHeader } from "@/components/layout/page-header";
import { QuizConfigForm } from "@/components/quiz/quiz-config-form";
import { Alert, AlertContent, AlertDescription, AlertIndicator, AlertTitle } from "@/components/tailgrids/alert";
import { LinkButton } from "@/components/tailgrids/button";
import { ApiError } from "@/lib/api/client";
import { describeError } from "@/lib/format";
import { notify } from "@/lib/notify";
import { useCreateQuiz, useDocument } from "@/lib/queries";

export function NewQuizView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const document = useDocument(id);
  const createQuiz = useCreateQuiz();
  const [blocking, setBlocking] = useState<{ title: string; message: string } | null>(null);

  // Do not show a stale error when the user comes back to this page later.
  useLayoutEffect(() => () => setBlocking(null), []);

  if (document.isPending) return <PageSkeleton label="Loading document" />;
  if (document.isError) {
    return (
      <ErrorState error={document.error} title="Couldn't load this document" onRetry={() => void document.refetch()} />
    );
  }

  const doc = document.data;
  const crumbs = [
    { label: "Documents", href: "/documents" },
    { label: doc.title, href: `/documents/${doc.id}` },
    { label: "New quiz" },
  ];

  if (doc.status !== "READY") {
    return (
      <>
        <PageHeader title="Generate a quiz" crumbs={crumbs} />
        <Alert variant="warning" className="max-w-none">
          <AlertIndicator />
          <AlertContent>
            <AlertTitle level={2}>This document isn&apos;t ready yet</AlertTitle>
            <AlertDescription>
              {doc.status === "FAILED"
                ? "Processing failed. Retry it from the document page first."
                : "It's still being processed. You can generate a quiz as soon as it's ready."}
            </AlertDescription>
            <LinkButton href={`/documents/${doc.id}`} size="xs" appearance="outline" className="mt-2">
              Go to document
            </LinkButton>
          </AlertContent>
        </Alert>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Generate a quiz"
        description={
          <>
            From <span className="font-medium text-title">{doc.title}</span>. Questions are written from your document
            and checked before you see them.
          </>
        }
        crumbs={crumbs}
      />

      {blocking ? (
        <Alert variant="destructive" className="mb-6 max-w-none">
          <AlertIndicator />
          <AlertContent>
            <AlertTitle level={2}>{blocking.title}</AlertTitle>
            <AlertDescription>{blocking.message}</AlertDescription>
          </AlertContent>
        </Alert>
      ) : null}

      <QuizConfigForm
        isPending={createQuiz.isPending}
        onSubmit={(config) => {
          setBlocking(null);
          createQuiz.mutate(
            { documentId: doc.id, ...config },
            {
              onSuccess: (quiz) => {
                notify.info("Generating your quiz", "This usually takes less than a minute.");
                router.push(`/quizzes/${quiz.id}`);
              },
              onError: (error) => {
                if (error instanceof ApiError && error.isRateLimited) {
                  setBlocking({ title: "Daily quiz limit reached", message: describeError(error) });
                } else {
                  notify.error("Couldn't start the quiz", error);
                }
              },
            },
          );
        }}
      />
    </>
  );
}
