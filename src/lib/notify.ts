/**
 * @file notify.ts
 * @description Thin wrapper over goey-toast so every notification uses the same wording rules and
 * API errors always carry their trace ID for support.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module lib/notify
 */
"use client";

import { gooeyToast } from "goey-toast";
import { ApiError } from "@/lib/api/client";
import { describeError } from "@/lib/format";

export const notify = {
  success(title: string, description?: string) {
    gooeyToast.success(title, { description });
  },
  info(title: string, description?: string) {
    gooeyToast.info(title, { description });
  },
  warning(title: string, description?: string) {
    gooeyToast.warning(title, { description });
  },
  /**
   * Shows an error toast for a caught value.
   *
   * @param title - what failed, e.g. "Upload failed"
   * @param error - the caught value; API errors add their message and trace ID
   */
  error(title: string, error?: unknown) {
    const message = error === undefined ? undefined : describeError(error);
    const traceId = error instanceof ApiError ? error.traceId : undefined;
    gooeyToast.error(title, {
      description: traceId ? `${message ?? ""} (Ref: ${traceId.slice(0, 8)})`.trim() : message,
      duration: 7000,
    });
  },
};
