/**
 * @file dashboard-view.tsx
 * @description Overview for a signed-in learner: totals, recent results, and the next useful action
 * (upload a first document, or generate a quiz from a ready one).
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module app/(app)/dashboard
 */
"use client";

import {
  ArrowRight,
  ClockThree,
  FileTextMultiple,
  QuestionMarkCircle,
  Sparkle,
  Target3,
  UploadCloud,
} from "@tailgrids/icons";
import Link from "next/link";
import type { ReactNode } from "react";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/feedback/states";
import { PageHeader } from "@/components/layout/page-header";
import { ScorePill } from "@/components/results/score";
import { StatusBadge } from "@/components/status/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/tailgrids/card";
import { LinkButton } from "@/components/tailgrids/button";
import { Skeleton } from "@/components/tailgrids/skeleton";
import { useAuth } from "@/lib/auth/auth-provider";
import { formatRelative, scorePercent } from "@/lib/format";
import { useAttempts, useDocuments, useQuizzes } from "@/lib/queries";

/** Attempts used for the average; the label says so, so the figure is not mistaken for a lifetime one. */
const AVERAGE_WINDOW = 20;

function StatCard({ label, value, hint, icon }: { label: string; value: ReactNode; hint?: string; icon: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{label}</span>
        <span aria-hidden="true" className="[&>svg]:size-4">
          {icon}
        </span>
      </div>
      <div className="mt-2 text-2xl font-semibold tracking-tight text-title tabular-nums">{value}</div>
      {hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function StatValue({ isPending, value }: { isPending: boolean; value: ReactNode }) {
  return isPending ? <Skeleton className="mt-2 h-6 w-12 rounded-md" /> : <>{value}</>;
}

function firstName(name: string): string {
  return name.includes("@") ? name.split("@")[0] : name.split(" ")[0];
}

export function DashboardView() {
  const { user } = useAuth();
  const documents = useDocuments(0, 5);
  const quizzes = useQuizzes(0, 1);
  const attempts = useAttempts(0, AVERAGE_WINDOW);

  const attemptItems = attempts.data?.items ?? [];
  const average =
    attemptItems.length > 0
      ? Math.round(attemptItems.reduce((sum, a) => sum + scorePercent(a.score, a.total), 0) / attemptItems.length)
      : null;
  const readyDocument = documents.data?.items.find((d) => d.status === "READY");
  const hasNoDocuments = documents.isSuccess && documents.data.total === 0;

  return (
    <>
      <PageHeader
        title={user ? `Welcome back, ${firstName(user.name)}` : "Dashboard"}
        description="Your documents, quizzes and recent results at a glance."
        actions={
          <LinkButton href="/documents/new" size="sm">
            <UploadCloud aria-hidden="true" />
            Upload document
          </LinkButton>
        }
      />

      <section aria-label="Totals" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          label="Documents"
          icon={<FileTextMultiple />}
          value={<StatValue isPending={documents.isPending} value={documents.data?.total ?? "—"} />}
        />
        <StatCard
          label="Quizzes"
          icon={<QuestionMarkCircle />}
          value={<StatValue isPending={quizzes.isPending} value={quizzes.data?.total ?? "—"} />}
        />
        <StatCard
          label="Attempts"
          icon={<ClockThree />}
          value={<StatValue isPending={attempts.isPending} value={attempts.data?.total ?? "—"} />}
        />
        <StatCard
          label="Average score"
          icon={<Target3 />}
          hint={
            attemptItems.length > 0
              ? `Last ${attemptItems.length} attempt${attemptItems.length === 1 ? "" : "s"}`
              : undefined
          }
          value={<StatValue isPending={attempts.isPending} value={average === null ? "—" : `${average}%`} />}
        />
      </section>

      {hasNoDocuments ? (
        <EmptyState
          className="mt-8"
          icon={<UploadCloud />}
          title="Start with your first document"
          description="Upload lecture notes, a paper or a handout. When it's processed, you can generate a quiz from it."
          action={
            <LinkButton href="/documents/new" size="sm">
              Upload a document
            </LinkButton>
          }
        />
      ) : readyDocument ? (
        <Card className="mt-8 md:min-w-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg md:text-lg">
              <Sparkle aria-hidden="true" className="size-5" />
              Ready for a quiz
            </CardTitle>
            <CardDescription className="text-sm">
              <span className="font-medium text-title">{readyDocument.title}</span> is processed. Generate a quiz to
              test yourself on it.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2 pb-5">
            <LinkButton href={`/documents/${readyDocument.id}/quiz/new`} size="sm">
              Generate quiz
            </LinkButton>
            <LinkButton href={`/documents/${readyDocument.id}`} size="sm" appearance="outline">
              View document
            </LinkButton>
          </CardContent>
        </Card>
      ) : null}

      <section aria-labelledby="recent-results" className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="recent-results" className="text-lg font-semibold text-title">
            Recent results
          </h2>
          <Link
            href="/history"
            className="inline-flex items-center gap-1 rounded-sm text-sm font-medium text-muted-foreground hover:text-title"
          >
            View all <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        {attempts.isPending ? (
          <ListSkeleton rows={3} label="Loading recent results" />
        ) : attempts.isError ? (
          <ErrorState
            error={attempts.error}
            title="Couldn't load your results"
            onRetry={() => void attempts.refetch()}
          />
        ) : attemptItems.length === 0 ? (
          <EmptyState
            icon={<Target3 />}
            title="No attempts yet"
            description="Results appear here after you submit your first quiz."
          />
        ) : (
          <ul className="divide-y divide-border rounded-xl border border-border">
            {attemptItems.slice(0, 5).map((attempt) => (
              <li key={attempt.id}>
                <Link
                  href={`/attempts/${attempt.id}`}
                  className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-accent sm:px-5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-title">{attempt.documentTitle}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {attempt.topic ? `Topic: ${attempt.topic} · ` : ""}
                      {formatRelative(attempt.submittedAt)}
                    </p>
                  </div>
                  <ScorePill score={attempt.score} total={attempt.total} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="latest-documents" className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="latest-documents" className="text-lg font-semibold text-title">
            Latest documents
          </h2>
          <Link
            href="/documents"
            className="inline-flex items-center gap-1 rounded-sm text-sm font-medium text-muted-foreground hover:text-title"
          >
            All documents <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        {documents.isPending ? (
          <ListSkeleton rows={3} label="Loading documents" />
        ) : documents.isError ? (
          <ErrorState
            error={documents.error}
            title="Couldn't load your documents"
            onRetry={() => void documents.refetch()}
          />
        ) : documents.data.items.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing uploaded yet.</p>
        ) : (
          <ul className="divide-y divide-border rounded-xl border border-border">
            {documents.data.items.map((document) => (
              <li key={document.id}>
                <Link
                  href={`/documents/${document.id}`}
                  className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-accent sm:px-5"
                >
                  <FileTextMultiple aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-title">{document.title}</p>
                    <p className="text-xs text-muted-foreground">Uploaded {formatRelative(document.createdAt)}</p>
                  </div>
                  <StatusBadge status={document.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
