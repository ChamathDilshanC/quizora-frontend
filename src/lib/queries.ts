/**
 * @file queries.ts
 * @description TanStack Query hooks over the API client: cache keys, polling while documents and
 * quizzes are being processed, and mutations that keep the cache consistent.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module lib/queries
 */
"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/client";
import { attemptsApi, documentsApi, quizzesApi } from "@/lib/api/endpoints";
import type {
  AttemptReview,
  CreateQuizRequest,
  DocumentStatus,
  QuizStatus,
  SubmitAttemptRequest,
} from "@/lib/api/types";

/** How often in-progress work is polled. */
export const POLL_INTERVAL_MS = 2000;

export const queryKeys = {
  documents: (page: number, size: number) => ["documents", "list", page, size] as const,
  document: (id: string) => ["documents", "detail", id] as const,
  documentStatus: (id: string) => ["documents", "status", id] as const,
  quizzes: (page: number, size: number, documentId?: string) =>
    ["quizzes", "list", documentId ?? "all", page, size] as const,
  quiz: (id: string) => ["quizzes", "detail", id] as const,
  attempts: (page: number, size: number) => ["attempts", "list", page, size] as const,
  attempt: (id: string) => ["attempts", "detail", id] as const,
};

/** Statuses that are still changing and therefore polled. */
export function isDocumentPending(status: DocumentStatus | undefined): boolean {
  return status === "UPLOADED" || status === "PROCESSING";
}

export function isQuizPending(status: QuizStatus | undefined): boolean {
  return status === "GENERATING";
}

/** Never retry client errors (4xx); retry other failures twice. */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
  return failureCount < 2;
}

export const queryDefaults = { retry: shouldRetry, staleTime: 15_000, refetchOnWindowFocus: true } as const;

export function useDocuments(page: number, size = 20) {
  return useQuery({
    queryKey: queryKeys.documents(page, size),
    queryFn: () => documentsApi.list({ page, size }),
    placeholderData: keepPreviousData,
    // Keep list badges current while any document on the page is still processing.
    refetchInterval: (query) =>
      query.state.data?.items.some((d) => isDocumentPending(d.status)) ? POLL_INTERVAL_MS * 2 : false,
  });
}

export function useDocument(id: string) {
  return useQuery({ queryKey: queryKeys.document(id), queryFn: () => documentsApi.get(id), enabled: id.length > 0 });
}

/** Polls ingestion progress until the document is READY or FAILED. */
export function useDocumentStatus(id: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.documentStatus(id),
    queryFn: () => documentsApi.status(id),
    enabled,
    refetchInterval: (query) =>
      isDocumentPending(query.state.data?.status ?? "PROCESSING") ? POLL_INTERVAL_MS : false,
  });
}

export function useQuizzes(page: number, size = 20, documentId?: string) {
  return useQuery({
    queryKey: queryKeys.quizzes(page, size, documentId),
    queryFn: () => quizzesApi.list({ page, size, documentId }),
    placeholderData: keepPreviousData,
    refetchInterval: (query) =>
      query.state.data?.items.some((q) => isQuizPending(q.status)) ? POLL_INTERVAL_MS * 2 : false,
  });
}

/** Polls generation progress until the quiz is READY or FAILED. */
export function useQuiz(id: string) {
  return useQuery({
    queryKey: queryKeys.quiz(id),
    queryFn: () => quizzesApi.get(id),
    refetchInterval: (query) =>
      isQuizPending(query.state.data?.quiz.status ?? "GENERATING") ? POLL_INTERVAL_MS : false,
    // Questions do not change once READY; do not refetch them behind the user's back mid-quiz.
    refetchOnWindowFocus: false,
  });
}

export function useAttempts(page: number, size = 20) {
  return useQuery({
    queryKey: queryKeys.attempts(page, size),
    queryFn: () => attemptsApi.list({ page, size }),
    placeholderData: keepPreviousData,
  });
}

export function useAttempt(id: string) {
  return useQuery({
    queryKey: queryKeys.attempt(id),
    queryFn: () => attemptsApi.get(id),
    // A stored attempt never changes.
    staleTime: Number.POSITIVE_INFINITY,
  });
}

export function useRetryDocument() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => documentsApi.retry(id),
    onSuccess: (document) => {
      client.setQueryData(queryKeys.document(document.id), document);
      void client.invalidateQueries({ queryKey: ["documents"] });
    },
  });
}

export function useCreateQuiz() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateQuizRequest) => quizzesApi.create(body),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["quizzes"] }),
  });
}

export function useRetryQuiz() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => quizzesApi.retry(id),
    onSuccess: (quiz) => {
      void client.invalidateQueries({ queryKey: queryKeys.quiz(quiz.id) });
      void client.invalidateQueries({ queryKey: ["quizzes", "list"] });
    },
  });
}

export function useSubmitAttempt(quizId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ body, idempotencyKey }: { body: SubmitAttemptRequest; idempotencyKey: string }) =>
      attemptsApi.submit(quizId, body, idempotencyKey),
    onSuccess: (review: AttemptReview) => {
      client.setQueryData(queryKeys.attempt(review.attempt.id), review);
      void client.invalidateQueries({ queryKey: ["attempts", "list"] });
    },
  });
}
