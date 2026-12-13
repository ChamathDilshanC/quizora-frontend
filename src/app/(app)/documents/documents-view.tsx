/**
 * @file documents-view.tsx
 * @description The user's documents with processing status, newest first, paginated. Rows still
 * processing refresh automatically.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module app/(app)/documents
 */
"use client";

import { ChevronRight, FileTextMultiple, UploadCloud } from "@tailgrids/icons";
import Link from "next/link";
import { useState } from "react";
import { DocumentIcon, documentTypeLabel } from "@/components/documents/document-icon";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/feedback/states";
import { Pager } from "@/components/feedback/pager";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status/status-badge";
import { LinkButton } from "@/components/tailgrids/button";
import { formatBytes, formatRelative } from "@/lib/format";
import { useDocuments } from "@/lib/queries";

const PAGE_SIZE = 10;

export function DocumentsView() {
  const [page, setPage] = useState(0);
  const documents = useDocuments(page, PAGE_SIZE);

  return (
    <>
      <PageHeader
        title="Documents"
        description="Everything you've uploaded. Generate quizzes from documents that are ready."
        actions={
          <LinkButton href="/documents/new" size="sm">
            <UploadCloud aria-hidden="true" />
            Upload document
          </LinkButton>
        }
      />

      {documents.isPending ? (
        <ListSkeleton rows={5} label="Loading documents" />
      ) : documents.isError ? (
        <ErrorState
          error={documents.error}
          title="Couldn't load your documents"
          onRetry={() => void documents.refetch()}
        />
      ) : documents.data.total === 0 ? (
        <EmptyState
          icon={<FileTextMultiple />}
          title="No documents yet"
          description="Upload a PDF, DOCX, TXT or Markdown file up to 20 MB to start generating quizzes."
          action={
            <LinkButton href="/documents/new" size="sm">
              Upload your first document
            </LinkButton>
          }
        />
      ) : (
        <>
          <p className="mb-3 text-sm text-muted-foreground">
            {documents.data.total} document{documents.data.total === 1 ? "" : "s"}
          </p>
          <ul
            className="divide-y divide-border rounded-xl border border-border"
            aria-busy={documents.isPlaceholderData}
          >
            {documents.data.items.map((document) => (
              <li
                key={document.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:flex-nowrap sm:px-5"
              >
                <Link
                  href={`/documents/${document.id}`}
                  className="group flex min-w-0 flex-1 items-center gap-4 rounded-md"
                >
                  <DocumentIcon contentType={document.contentType} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-title group-hover:underline">{document.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {documentTypeLabel(document.contentType)} · {formatBytes(document.sizeBytes)} ·{" "}
                      {formatRelative(document.createdAt)}
                    </p>
                  </div>
                </Link>
                <div className="ml-13 flex items-center gap-3 sm:ml-0">
                  <StatusBadge status={document.status} />
                  {document.status === "READY" ? (
                    <LinkButton
                      href={`/documents/${document.id}/quiz/new`}
                      size="xs"
                      appearance="outline"
                      className="h-8 px-3"
                    >
                      Generate quiz
                    </LinkButton>
                  ) : (
                    <LinkButton
                      href={`/documents/${document.id}`}
                      size="icon-xs"
                      variant="ghost"
                      aria-label={`Open ${document.title}`}
                    >
                      <ChevronRight />
                    </LinkButton>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <Pager page={page} size={PAGE_SIZE} total={documents.data.total} onPageChange={setPage} />
        </>
      )}
    </>
  );
}
