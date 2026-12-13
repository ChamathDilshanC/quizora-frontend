/**
 * @file endpoints.ts
 * @description Typed functions for every backend endpoint the web app uses.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module lib/api/endpoints
 */

import { apiRequest } from "./client";
import type {
  AttemptReview,
  AttemptSummary,
  CreateDocumentRequest,
  CreateQuizRequest,
  DocumentStatusView,
  DocumentView,
  Page,
  QuizDetail,
  QuizSummary,
  SubmitAttemptRequest,
  UploadUrlRequest,
  UploadUrlResponse,
} from "./types";

/** Largest page size the backend accepts. */
export const MAX_PAGE_SIZE = 50;

export interface PageQuery {
  /** Zero-based page number. */
  page?: number;
  /** 1–{@link MAX_PAGE_SIZE}. */
  size?: number;
}

export const documentsApi = {
  /** Requests a presigned S3 URL. Counts against the daily upload-URL limit. */
  requestUploadUrl: (body: UploadUrlRequest) =>
    apiRequest<UploadUrlResponse>("/documents/upload-url", { method: "POST", body }),
  /** Registers an uploaded object and queues ingestion (202). Idempotent per `s3Key`. */
  create: (body: CreateDocumentRequest) => apiRequest<DocumentView>("/documents", { method: "POST", body }),
  list: ({ page = 0, size = 20 }: PageQuery = {}) =>
    apiRequest<Page<DocumentView>>("/documents", { query: { page, size } }),
  get: (id: string) => apiRequest<DocumentView>(`/documents/${encodeURIComponent(id)}`),
  status: (id: string) => apiRequest<DocumentStatusView>(`/documents/${encodeURIComponent(id)}/status`),
  /** Re-queues a FAILED document (202); `409` for any other status. */
  retry: (id: string) => apiRequest<DocumentView>(`/documents/${encodeURIComponent(id)}/retry`, { method: "POST" }),
};

export const quizzesApi = {
  /** Starts generation (202). Counts against the daily quiz limit (`429` when exhausted). */
  create: (body: CreateQuizRequest) => apiRequest<QuizSummary>("/quizzes", { method: "POST", body }),
  list: ({ page = 0, size = 20, documentId }: PageQuery & { documentId?: string } = {}) =>
    apiRequest<Page<QuizSummary>>("/quizzes", { query: { page, size, documentId } }),
  /** Status, progress and, once READY, questions without answers. */
  get: (id: string) => apiRequest<QuizDetail>(`/quizzes/${encodeURIComponent(id)}`),
  retry: (id: string) => apiRequest<QuizSummary>(`/quizzes/${encodeURIComponent(id)}/retry`, { method: "POST" }),
};

export const attemptsApi = {
  /**
   * Submits answers for server-side scoring (201).
   *
   * @param idempotencyKey - 8–100 letters, digits, `-` or `_`. Reusing the key returns the first result,
   *   which makes a retry after a network failure safe.
   */
  submit: (quizId: string, body: SubmitAttemptRequest, idempotencyKey: string) =>
    apiRequest<AttemptReview>(`/quizzes/${encodeURIComponent(quizId)}/attempts`, {
      method: "POST",
      body,
      headers: { "Idempotency-Key": idempotencyKey },
    }),
  list: ({ page = 0, size = 20 }: PageQuery = {}) =>
    apiRequest<Page<AttemptSummary>>("/attempts", { query: { page, size } }),
  get: (id: string) => apiRequest<AttemptReview>(`/attempts/${encodeURIComponent(id)}`),
};
