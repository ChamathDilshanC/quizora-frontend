/**
 * @file types.ts
 * @description Types for the Quizora backend API (`/api/v1`), mirroring the backend DTOs.
 *
 * Source of truth: the backend controllers and `docs/openapi.json` in quizora-backend. The
 * pre-submission quiz types deliberately have no answer, explanation or source fields.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module lib/api/types
 */

export type DocumentStatus = "UPLOADED" | "PROCESSING" | "READY" | "FAILED";
export type QuizStatus = "GENERATING" | "READY" | "FAILED";
export type Difficulty = "EASY" | "MEDIUM" | "HARD";

/** One page of results; `page` is zero-based. */
export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  total: number;
}

export interface UploadUrlRequest {
  fileName: string;
  contentType: string;
  sizeBytes: number;
}

export interface UploadUrlResponse {
  uploadUrl: string;
  s3Key: string;
  expiresAt: string;
}

export interface CreateDocumentRequest {
  s3Key: string;
  title: string;
}

export interface DocumentView {
  id: string;
  title: string;
  contentType: string;
  sizeBytes: number;
  status: DocumentStatus;
  failureReason: string | null;
  createdAt: string;
}

export interface DocumentStatusView {
  id: string;
  status: DocumentStatus;
  stage: string;
  percent: number;
  failureReason: string | null;
}

export interface CreateQuizRequest {
  documentId: string;
  questionCount: number;
  difficulty: Difficulty;
  topic?: string;
}

export interface QuizSummary {
  id: string;
  documentId: string;
  topic: string | null;
  difficulty: Difficulty;
  requestedCount: number;
  questionCount: number;
  status: QuizStatus;
  failureReason: string | null;
  createdAt: string;
}

/** A question as served before submission: text and options only. */
export interface QuestionView {
  id: string;
  position: number;
  text: string;
  options: string[];
}

export interface QuizDetail {
  quiz: QuizSummary;
  stage: string;
  percent: number;
  questions: QuestionView[];
}

export interface AnswerRequest {
  questionId: string;
  /** 0–3, or `null` for an unanswered question (scored as incorrect). */
  selectedIndex: number | null;
}

export interface SubmitAttemptRequest {
  answers: AnswerRequest[];
}

export interface AttemptSummary {
  id: string;
  quizId: string;
  documentId: string;
  documentTitle: string;
  topic: string | null;
  score: number;
  total: number;
  submittedAt: string;
}

/** A question after submission, with the answer revealed by the server. */
export interface ReviewedQuestion {
  questionId: string;
  position: number;
  text: string;
  options: string[];
  selectedIndex: number | null;
  correctIndex: number;
  correct: boolean;
  explanation: string;
  sourcePassage: string | null;
}

export interface AttemptReview {
  attempt: AttemptSummary;
  questions: ReviewedQuestion[];
}

/** RFC 9457 Problem Details as returned by the backend. */
export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  traceId?: string;
}
