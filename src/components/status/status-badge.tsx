/**
 * @file status-badge.tsx
 * @description Badges for document and quiz processing status. Status is conveyed by text and an
 * icon, never by colour alone.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/status
 */
import { CheckCircle1, ClockThree, ErrorCircle, RefreshCircle1Clockwise } from "@tailgrids/icons";
import { Badge, type BadgeProps } from "@/components/tailgrids/badge";
import type { DocumentStatus, QuizStatus } from "@/lib/api/types";

type Status = DocumentStatus | QuizStatus;

const STATUS_STYLES: Record<Status, { label: string; variant: BadgeProps["variant"]; icon: React.ReactNode }> = {
  UPLOADED: { label: "Queued", variant: "secondary", icon: <ClockThree aria-hidden="true" /> },
  PROCESSING: {
    label: "Processing",
    variant: "warning",
    icon: <RefreshCircle1Clockwise aria-hidden="true" className="motion-safe:animate-spin" />,
  },
  GENERATING: {
    label: "Generating",
    variant: "warning",
    icon: <RefreshCircle1Clockwise aria-hidden="true" className="motion-safe:animate-spin" />,
  },
  READY: { label: "Ready", variant: "success", icon: <CheckCircle1 aria-hidden="true" /> },
  FAILED: { label: "Failed", variant: "destructive", icon: <ErrorCircle aria-hidden="true" /> },
};

/**
 * Shows a status such as "Ready" or "Processing".
 *
 * @param status - document or quiz status from the API
 * @param size - badge size (default `sm`)
 */
export function StatusBadge({ status, size = "sm" }: { status: Status; size?: BadgeProps["size"] }) {
  const style = STATUS_STYLES[status];
  return (
    <Badge variant={style.variant} size={size} leadingIcon={style.icon}>
      {style.label}
    </Badge>
  );
}

/** A small dot for dense lists; the status text is provided to screen readers. */
export function StatusDot({ status }: { status: Status }) {
  const tone =
    status === "READY"
      ? "bg-success"
      : status === "FAILED"
        ? "bg-destructive"
        : status === "UPLOADED"
          ? "bg-muted-foreground"
          : "bg-warning motion-safe:animate-pulse";
  return (
    <span className="inline-flex items-center">
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${tone}`} />
      <span className="sr-only">{STATUS_STYLES[status].label}</span>
    </span>
  );
}
