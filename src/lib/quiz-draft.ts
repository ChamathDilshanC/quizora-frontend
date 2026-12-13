/**
 * @file quiz-draft.ts
 * @description Unsubmitted answers for a quiz, kept in `sessionStorage` so a reload does not lose
 * them. The draft also holds the attempt's idempotency key: retrying a submission after a network
 * failure reuses the key, so the server stores the attempt only once.
 *
 * Only the user's own selections are stored. Nothing here can contain correct answers, because the
 * browser never receives them before submission.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module lib/quiz-draft
 */

export interface QuizDraft {
  /** Selected option (0–3) per question ID. Unanswered questions are absent. */
  answers: Record<string, number>;
  /** Zero-based index of the question on screen. */
  currentIndex: number;
  /** Sent as `Idempotency-Key`; 8–100 letters, digits, `-` or `_`. */
  idempotencyKey: string;
}

const KEY_PREFIX = "quizora:quiz-draft:";

function storageKey(quizId: string): string {
  return `${KEY_PREFIX}${quizId}`;
}

/** A fresh idempotency key (a UUID, which satisfies the backend's format rule). */
export function newIdempotencyKey(): string {
  return crypto.randomUUID();
}

/** A new, empty draft. */
export function emptyDraft(): QuizDraft {
  return { answers: {}, currentIndex: 0, idempotencyKey: newIdempotencyKey() };
}

const KEY_PATTERN = /^[A-Za-z0-9_-]{8,100}$/;

/**
 * Restores a draft, discarding anything malformed or not belonging to the given questions.
 *
 * @param raw - stored JSON
 * @param questionIds - IDs of the quiz's questions, in order
 * @returns the cleaned draft, or `null` when nothing usable was stored
 */
export function parseDraft(raw: string | null, questionIds: readonly string[]): QuizDraft | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof value !== "object" || value === null) return null;
  const candidate = value as Partial<QuizDraft>;
  if (typeof candidate.idempotencyKey !== "string" || !KEY_PATTERN.test(candidate.idempotencyKey)) return null;

  const known = new Set(questionIds);
  const answers: Record<string, number> = {};
  for (const [questionId, selected] of Object.entries(candidate.answers ?? {})) {
    if (known.has(questionId) && Number.isInteger(selected) && selected >= 0 && selected <= 3) {
      answers[questionId] = selected;
    }
  }
  const lastIndex = Math.max(0, questionIds.length - 1);
  const index = Number.isInteger(candidate.currentIndex)
    ? Math.min(Math.max(candidate.currentIndex!, 0), lastIndex)
    : 0;
  return { answers, currentIndex: index, idempotencyKey: candidate.idempotencyKey };
}

/** Loads the stored draft for a quiz, or a new one. */
export function loadDraft(quizId: string, questionIds: readonly string[]): QuizDraft {
  try {
    return parseDraft(window.sessionStorage.getItem(storageKey(quizId)), questionIds) ?? emptyDraft();
  } catch {
    // Storage can be unavailable (privacy mode, quota); the quiz still works without persistence.
    return emptyDraft();
  }
}

export function saveDraft(quizId: string, draft: QuizDraft): void {
  try {
    window.sessionStorage.setItem(storageKey(quizId), JSON.stringify(draft));
  } catch {
    // Not fatal: answers stay in memory.
  }
}

export function clearDraft(quizId: string): void {
  try {
    window.sessionStorage.removeItem(storageKey(quizId));
  } catch {
    // Nothing to clear.
  }
}

/**
 * Builds the submission body: every question, in order, with `null` for unanswered ones (the server
 * scores those as incorrect).
 */
export function toSubmission(questionIds: readonly string[], answers: Readonly<Record<string, number>>) {
  return {
    answers: questionIds.map((questionId) => ({
      questionId,
      selectedIndex: answers[questionId] ?? null,
    })),
  };
}
