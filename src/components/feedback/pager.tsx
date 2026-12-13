/**
 * @file pager.tsx
 * @description Page navigation for API lists. Converts between the API's zero-based pages and the
 * one-based pages people read, and hides itself when everything fits on one page.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/feedback
 */
"use client";

import { Pagination } from "@/components/tailgrids/pagination";

/**
 * @param page - current zero-based page
 * @param size - page size used for the request
 * @param total - total rows across all pages
 * @param onPageChange - receives the new zero-based page
 */
export function Pager({
  page,
  size,
  total,
  onPageChange,
}: {
  page: number;
  size: number;
  total: number;
  onPageChange: (page: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(total / size));
  if (totalPages <= 1) return null;
  return (
    <div className="mt-6 flex flex-col items-center gap-2">
      <Pagination
        currentPage={Math.min(page + 1, totalPages)}
        totalPages={totalPages}
        onPageChange={(next) => onPageChange(Math.min(Math.max(next, 1), totalPages) - 1)}
        sideLayout="label"
      />
      <p className="text-xs text-muted-foreground" aria-live="polite">
        Page {page + 1} of {totalPages}
      </p>
    </div>
  );
}
