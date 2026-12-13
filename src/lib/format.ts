/**
 * @file format.ts
 * @description Display formatting for sizes, dates, scores, durations and API error messages.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module lib/format
 */

import { ApiError } from "@/lib/api/client";
import type { Difficulty } from "@/lib/api/types";

const UNITS = ["B", "KB", "MB", "GB"] as const;

/**
 * @example formatBytes(1536) // "1.5 KB"
 */
export function formatBytes(bytes: number): string {
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = unit === 0 || value >= 10 ? 0 : 1;
  return `${value.toFixed(digits)} ${UNITS[unit]}`;
}

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium" });
const dateTimeFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso));
}

const relativeFormatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const RELATIVE_STEPS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ["second", 60],
  ["minute", 60],
  ["hour", 24],
  ["day", 7],
  ["week", 4.345],
  ["month", 12],
  ["year", Number.POSITIVE_INFINITY],
];

/**
 * @param iso - a past or future timestamp
 * @param now - reference time in milliseconds (defaults to now)
 * @example formatRelative(fiveMinutesAgo) // "5 minutes ago"
 */
export function formatRelative(iso: string, now: number = Date.now()): string {
  let value = (new Date(iso).getTime() - now) / 1000;
  for (const [unit, step] of RELATIVE_STEPS) {
    if (Math.abs(value) < step) return relativeFormatter.format(Math.round(value), unit);
    value /= step;
  }
  return formatDate(iso);
}

/** Whole-number percentage; 0 when `total` is 0. */
export function scorePercent(score: number, total: number): number {
  return total > 0 ? Math.round((score / total) * 100) : 0;
}

/**
 * Human wording for a wait in seconds, rounded up to the coarsest useful unit.
 *
 * @example formatWait(5400) // "2 hours"
 */
export function formatWait(seconds: number): string {
  if (seconds < 90) return "a minute";
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 90) return `${minutes} minutes`;
  return `${Math.ceil(minutes / 60)} hours`;
}

export const DIFFICULTY_LABELS: Readonly<Record<Difficulty, string>> = {
  EASY: "Easy",
  MEDIUM: "Medium",
  HARD: "Hard",
};

/** Option letter for a zero-based index: 0 → "A". */
export function optionLetter(index: number): string {
  return String.fromCharCode(65 + index);
}

/**
 * Turns any thrown value into a short message suitable for a toast or an inline alert.
 *
 * @param error - the caught value
 * @param fallback - wording used when nothing more specific is known
 */
export function describeError(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (error instanceof ApiError) {
    if (error.isRateLimited) {
      const wait = error.retryAfterSeconds === undefined ? "later" : `in ${formatWait(error.retryAfterSeconds)}`;
      return `You've reached today's limit. Try again ${wait}.`;
    }
    if (error.status === 401) return "Your session has expired. Please sign in again.";
    if (error.status === 403) return "You don't have access to this.";
    if (error.status === 503)
      return error.detail ?? "The service is temporarily unavailable. Please try again shortly.";
    if (error.status >= 500) return "The server hit an unexpected error. Please try again.";
    return error.detail ?? error.title ?? fallback;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
