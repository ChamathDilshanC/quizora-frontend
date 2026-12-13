/**
 * @file document-view.tsx
 * @description One document: processing progress (polled), failure with retry, file details, and the
 * quizzes generated from it.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module app/(app)/documents/[id]
 */
"use client";

import { FileTextMultiple, QuestionMarkCircle, Reload, Sparkle } from "@tailgrids/icons";
import { useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DocumentIcon, documentTypeLabel } from "@/components/documents/document-icon";
import { EmptyState, ErrorState, ListSkeleton, PageSkeleton } from "@/components/feedback/states";
import { Pager } from "@/components/feedback/pager";
import { PageHeader } from "@/components/layout/page-header";
import { QuizListItem } from "@/components/quiz/quiz-list-item";
import { JobProgress } from "@/components/status/job-progress";
import { StatusBadge } from "@/components/status/status-badge";
import { Alert, AlertContent, AlertDescription, AlertIndicator, AlertTitle } from "@/components/tailgrids/alert";
import { Button, LinkButton } from "@/components/tailgrids/button";
import { ApiError } from "@/lib/api/client";
import type { DocumentStatus } from "@/lib/api/types";
import { formatBytes, formatDateTime } from "@/lib/format";
import { notify } from "@/lib/notify";
import {
  isDocumentPending,
  queryKeys,
  useDocument,
  useDocumentStatus,
  useQuizzes,
  useRetryDocument,
} from "@/lib/queries";

const QUIZ_PAGE_SIZE = 10;

function DetailRow({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-sm">
      <dt className="text-muted-foreground">{term}</dt>
      <dd className="text-right text-title">{children}</dd>
    </div>
  );
}

export function DocumentView() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const document = useDocument(id);
  const status = useDocumentStatus(id, document.isSuccess && isDocumentPending(document.data.status));
  const retry = useRetryDocument();
  const [quizPage, setQuizPage] = useState(0);
  const quizzes = useQuizzes(quizPage, QUIZ_PAGE_SIZE, id);

  const liveStatus: DocumentStatus | undefined = status.data?.status ?? document.data?.status;
  const previousStatus = useRef<DocumentStatus | undefined>(undefined);

  // Announce the end of processing that happened while the user was watching, and refresh the record.
  useEffect(() => {
    const before = previousStatus.current;
    previousStatus.current = liveStatus;
    if (!before || before === liveStatus || !isDocumentPending(before)) return;
    if (liveStatus === "READY") {
      notify.success("Document ready", "You can now generate a quiz from it.");
    } else if (liveStatus === "FAILED") {
      notify.error("Processing failed", status.data?.failureReason ?? undefined);
    }
    if (liveStatus && !isDocumentPending(liveStatus)) {
      void queryClient.invalidateQueries({ queryKey: queryKeys.document(id) });
      void queryClient.invalidateQueries({ queryKey: ["documents", "list"] });
    }
  }, [liveStatus, id, queryClient, status.data?.failureReason]);

  if (document.isPending) return <PageSkeleton label="Loading document" />;
  if (document.isError) {
    const isMissing = document.error instanceof ApiError && document.error.isNotFound;
    return isMissing ? (
      <EmptyState
        icon={<FileTextMultiple />}
        title="Document not found"
        description="It may have been removed, or the link is wrong."
        action={
          <LinkButton href="/documents" size="sm">
            Back to documents
          </LinkButton>
        }
      />
    ) : (
      <ErrorState error={document.error} title="Couldn't load this document" onRetry={() => void document.refetch()} />
    );
  }

  const doc = document.data;
  const current = liveStatus ?? doc.status;
  const failureReason = status.data?.failureReason ?? doc.failureReason;

  const retryProcessing = () =>
    retry.mutate(doc.id, {
      onSuccess: () => {
        previousStatus.current = "UPLOADED";
        void queryClient.invalidateQueries({ queryKey: queryKeys.documentStatus(doc.id) });
        notify.info("Processing again", "We'll let you know when it's ready.");
      },
      onError: (error) => notify.error("Couldn't retry processing", error),
    });

  return (
    <>
      <PageHeader
        title={doc.title}
        crumbs={[{ label: "Documents", href: "/documents" }, { label: doc.title }]}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            <StatusBadge status={current} size="md" />
            <span className="text-sm">
              {documentTypeLabel(doc.contentType)} · {formatBytes(doc.sizeBytes)}
            </span>
          </span>
        }
        actions={
          current === "READY" ? (
            <LinkButton href={`/documents/${doc.id}/quiz/new`} size="sm">
              <Sparkle aria-hidden="true" />
              Generate quiz
            </LinkButton>
          ) : current === "FAILED" ? (
            <Button size="sm" isPending={retry.isPending} onPress={retryProcessing}>
              <Reload aria-hidden="true" />
              Retry processing
            </Button>
          ) : null
        }
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="flex min-w-0 flex-col gap-8">
          {isDocumentPending(current) ? (
            <JobProgress
              title="Processing your document"
              stage={status.data?.stage ?? current}
              percent={status.data?.percent ?? 0}
              hint="We extract the text, split it into passages and index them. This usually takes under a minute; you can leave this page."
            />
          ) : null}

          {current === "FAILED" ? (
            <Alert variant="destructive" className="max-w-none">
              <AlertIndicator />
              <AlertContent>
                <AlertTitle level={2}>We couldn&apos;t process this document</AlertTitle>
                <AlertDescription>
                  {failureReason ?? "Something went wrong while reading the file."} Check that the file opens and that
                  its text is selectable, then retry.
                </AlertDescription>
              </AlertContent>
            </Alert>
          ) : null}

          <section aria-labelledby="quizzes-heading">
            <h2 id="quizzes-heading" className="mb-3 text-lg font-semibold text-title">
              Quizzes
            </h2>
            {quizzes.isPending ? (
              <ListSkeleton rows={2} label="Loading quizzes" />
            ) : quizzes.isError ? (
              <ErrorState error={quizzes.error} title="Couldn't load quizzes" onRetry={() => void quizzes.refetch()} />
            ) : quizzes.data.total === 0 ? (
              <EmptyState
                icon={<QuestionMarkCircle />}
                title="No quizzes yet"
                description={
                  current === "READY"
                    ? "Generate your first quiz from this document."
                    : "You can generate quizzes once processing has finished."
                }
                action={
                  current === "READY" ? (
                    <LinkButton href={`/documents/${doc.id}/quiz/new`} size="sm">
                      Generate quiz
                    </LinkButton>
                  ) : undefined
                }
              />
            ) : (
              <>
                <ul className="divide-y divide-border rounded-xl border border-border">
                  {quizzes.data.items.map((quiz) => (
                    <QuizListItem key={quiz.id} quiz={quiz} />
                  ))}
                </ul>
                <Pager page={quizPage} size={QUIZ_PAGE_SIZE} total={quizzes.data.total} onPageChange={setQuizPage} />
              </>
            )}
          </section>
        </div>

        <aside
          aria-label="Document details"
          className="h-fit rounded-2xl border border-border bg-muted/40 p-5 lg:sticky lg:top-24"
        >
          <div className="flex items-center gap-3">
            <DocumentIcon contentType={doc.contentType} />
            <p className="text-sm font-semibold text-title">Details</p>
          </div>
          <dl className="mt-3 divide-y divide-border">
            <DetailRow term="Type">{documentTypeLabel(doc.contentType)}</DetailRow>
            <DetailRow term="Size">{formatBytes(doc.sizeBytes)}</DetailRow>
            <DetailRow term="Uploaded">{formatDateTime(doc.createdAt)}</DetailRow>
            <DetailRow term="Quizzes">{quizzes.data?.total ?? "—"}</DetailRow>
          </dl>
        </aside>
      </div>
    </>
  );
}
