/**
 * @file history-view.tsx
 * @description All past attempts, newest first, with document, topic, score and date. A table on
 * wide screens and a stacked list on phones.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module app/(app)/history
 */
"use client";

import { ClockThree } from "@tailgrids/icons";
import Link from "next/link";
import { useState } from "react";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/feedback/states";
import { Pager } from "@/components/feedback/pager";
import { PageHeader } from "@/components/layout/page-header";
import { ScorePill } from "@/components/results/score";
import { LinkButton } from "@/components/tailgrids/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/tailgrids/table";
import { formatDateTime, formatRelative } from "@/lib/format";
import { useAttempts } from "@/lib/queries";

const PAGE_SIZE = 15;

export function HistoryView() {
  const [page, setPage] = useState(0);
  const attempts = useAttempts(page, PAGE_SIZE);

  return (
    <>
      <PageHeader title="History" description="Every quiz you've submitted. Open one to review its answers." />

      {attempts.isPending ? (
        <ListSkeleton rows={5} label="Loading history" />
      ) : attempts.isError ? (
        <ErrorState error={attempts.error} title="Couldn't load your history" onRetry={() => void attempts.refetch()} />
      ) : attempts.data.total === 0 ? (
        <EmptyState
          icon={<ClockThree />}
          title="No attempts yet"
          description="Take a quiz and your results will be listed here."
          action={
            <LinkButton href="/quizzes" size="sm">
              Find a quiz
            </LinkButton>
          }
        />
      ) : (
        <>
          <div className="hidden md:block" aria-busy={attempts.isPlaceholderData}>
            <Table className="text-sm">
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead scope="col">Document</TableHead>
                  <TableHead scope="col">Topic</TableHead>
                  <TableHead scope="col">Score</TableHead>
                  <TableHead scope="col">Submitted</TableHead>
                  <TableHead scope="col">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attempts.data.items.map((attempt) => (
                  <TableRow key={attempt.id} className="hover:bg-muted/40">
                    <TableCell className="max-w-64 truncate text-title">{attempt.documentTitle}</TableCell>
                    <TableCell className="max-w-48 truncate font-normal">{attempt.topic ?? "Whole document"}</TableCell>
                    <TableCell>
                      <ScorePill score={attempt.score} total={attempt.total} />
                    </TableCell>
                    <TableCell className="font-normal whitespace-nowrap">
                      <time dateTime={attempt.submittedAt} title={formatDateTime(attempt.submittedAt)}>
                        {formatRelative(attempt.submittedAt)}
                      </time>
                    </TableCell>
                    <TableCell className="text-right">
                      <LinkButton href={`/attempts/${attempt.id}`} size="xs" appearance="outline" className="h-8 px-3">
                        Review<span className="sr-only"> attempt on {attempt.documentTitle}</span>
                      </LinkButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <ul className="divide-y divide-border rounded-xl border border-border md:hidden">
            {attempts.data.items.map((attempt) => (
              <li key={attempt.id}>
                <Link href={`/attempts/${attempt.id}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-accent">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-title">{attempt.documentTitle}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {attempt.topic ? `${attempt.topic} · ` : ""}
                      {formatRelative(attempt.submittedAt)}
                    </p>
                  </div>
                  <ScorePill score={attempt.score} total={attempt.total} />
                </Link>
              </li>
            ))}
          </ul>

          <Pager page={page} size={PAGE_SIZE} total={attempts.data.total} onPageChange={setPage} />
        </>
      )}
    </>
  );
}
