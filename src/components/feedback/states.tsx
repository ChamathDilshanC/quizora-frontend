/**
 * @file states.tsx
 * @description Shared empty, error and loading states so every page handles them the same way.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/feedback
 */
"use client";

import { Reload } from "@tailgrids/icons";
import type { ReactNode } from "react";
import { Alert, AlertContent, AlertDescription, AlertIndicator, AlertTitle } from "@/components/tailgrids/alert";
import { Button } from "@/components/tailgrids/button";
import { Skeleton } from "@/components/tailgrids/skeleton";
import { ApiError } from "@/lib/api/client";
import { describeError } from "@/lib/format";
import { cn } from "@/utils/cn";

/**
 * Placeholder for a list or section with no content yet.
 *
 * @param icon - decorative icon (hidden from assistive technology)
 * @param title - short statement of what is missing
 * @param description - what the user can do about it
 * @param action - usually one primary button
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-14 text-center",
        className,
      )}
    >
      {icon ? (
        <div
          aria-hidden="true"
          className="mb-4 flex size-11 items-center justify-center rounded-lg border border-border bg-background text-title shadow-xs [&>svg]:size-5"
        >
          {icon}
        </div>
      ) : null}
      <h2 className="text-base font-semibold text-title">{title}</h2>
      {description ? <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

/**
 * Inline error with a retry action and the request's trace ID for support.
 *
 * @param error - the caught value
 * @param title - what could not be done, e.g. "Couldn't load documents"
 * @param onRetry - shows a "Try again" button when given
 */
export function ErrorState({
  error,
  title = "Something went wrong",
  onRetry,
  className,
}: {
  error: unknown;
  title?: string;
  onRetry?: () => void;
  className?: string;
}) {
  const traceId = error instanceof ApiError ? error.traceId : undefined;
  return (
    <Alert variant="destructive" className={cn("max-w-none", className)}>
      <AlertIndicator />
      <AlertContent>
        <AlertTitle level={2}>{title}</AlertTitle>
        <AlertDescription>
          {describeError(error)}
          {traceId ? <span className="mt-1 block font-mono text-xs">Reference: {traceId}</span> : null}
        </AlertDescription>
        {onRetry ? (
          <Button size="xs" appearance="outline" className="mt-2" onPress={onRetry}>
            <Reload aria-hidden="true" className="size-4" />
            Try again
          </Button>
        ) : null}
      </AlertContent>
    </Alert>
  );
}

/** Skeleton rows for a loading list. */
export function ListSkeleton({ rows = 4, label = "Loading" }: { rows?: number; label?: string }) {
  return (
    <div
      aria-busy="true"
      aria-label={label}
      className="flex flex-col divide-y divide-border rounded-xl border border-border"
    >
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-4 px-5 py-4">
          <Skeleton className="size-9 rounded-lg" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="w-1/4" />
          </div>
          <Skeleton className="h-5 w-16" />
        </div>
      ))}
    </div>
  );
}

/** Skeleton for a full page body. */
export function PageSkeleton({ label = "Loading page" }: { label?: string }) {
  return (
    <div aria-busy="true" aria-label={label} className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-7 w-1/3 rounded-md" />
        <Skeleton className="w-1/2" />
      </div>
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-24 w-full rounded-xl" />
    </div>
  );
}
