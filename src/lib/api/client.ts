/**
 * @file client.ts
 * @description The single HTTP client for the Quizora backend: attaches the access token, parses
 * RFC 9457 Problem Details into {@link ApiError}, and retries once after refreshing an expired token.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module lib/api/client
 */

import { getConfig } from "@/lib/config";
import type { ProblemDetails } from "./types";

/** A failed API call. `status` is 0 when the server could not be reached. */
export class ApiError extends Error {
  readonly status: number;
  readonly title: string;
  readonly detail: string | undefined;
  readonly traceId: string | undefined;
  /** Seconds until a rate limit resets, from the `Retry-After` header. */
  readonly retryAfterSeconds: number | undefined;

  constructor(init: { status: number; title: string; detail?: string; traceId?: string; retryAfterSeconds?: number }) {
    super(init.detail ?? init.title);
    this.name = "ApiError";
    this.status = init.status;
    this.title = init.title;
    this.detail = init.detail;
    this.traceId = init.traceId;
    this.retryAfterSeconds = init.retryAfterSeconds;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isRateLimited(): boolean {
    return this.status === 429;
  }
}

/** Supplies and refreshes the access token. Registered once by the auth provider. */
export interface TokenSource {
  /** The current access token, or `null` when signed out. */
  getAccessToken(): Promise<string | null>;
  /** Tries to obtain a fresh token; resolves `null` when that is impossible. */
  refreshAccessToken(): Promise<string | null>;
  /** Called when the session cannot be recovered; should start a new sign-in. */
  onSessionExpired(): void;
}

let tokenSource: TokenSource | null = null;

/**
 * Registers the token source used by every request.
 *
 * @param source - the auth layer's token source, or `null` to detach it
 */
export function setTokenSource(source: TokenSource | null): void {
  tokenSource = source;
}

function parseRetryAfter(header: string | null): number | undefined {
  if (!header) return undefined;
  const seconds = Number(header);
  if (Number.isFinite(seconds) && seconds >= 0) return seconds;
  const date = Date.parse(header);
  return Number.isNaN(date) ? undefined : Math.max(0, Math.round((date - Date.now()) / 1000));
}

/**
 * Converts a non-2xx response into an {@link ApiError}, reading Problem Details when present.
 *
 * @param response - the failed response
 * @returns the error to throw
 */
export async function toApiError(response: Response): Promise<ApiError> {
  let problem: ProblemDetails = {};
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("json")) {
    try {
      problem = (await response.json()) as ProblemDetails;
    } catch {
      // A malformed error body is not worth failing over; the status still describes the error.
      problem = {};
    }
  }
  return new ApiError({
    status: response.status,
    title: problem.title || response.statusText || "Request failed",
    detail: problem.detail,
    traceId: problem.traceId ?? response.headers.get("x-trace-id") ?? undefined,
    retryAfterSeconds: parseRetryAfter(response.headers.get("retry-after")),
  });
}

export interface RequestOptions {
  method?: "GET" | "POST";
  /** JSON body; serialized with `JSON.stringify`. */
  body?: unknown;
  /** Query parameters; `undefined` values are skipped. */
  query?: Record<string, string | number | undefined>;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

function buildUrl(path: string, query: RequestOptions["query"]): string {
  const url = new URL(`${getConfig().apiBaseUrl}/api/v1${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function send(url: string, options: RequestOptions, token: string | null): Promise<Response> {
  const headers: Record<string, string> = { Accept: "application/json", ...options.headers };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    return await fetch(url, {
      method: options.method ?? "GET",
      headers,
      // The backend rejects chunked bodies (411), so the body is always a complete string.
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
      // Authentication uses the Authorization header only; never send cookies to the API.
      credentials: "omit",
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError({
      status: 0,
      title: "Network error",
      detail: "Can't reach the Quizora server. Check your connection and try again.",
    });
  }
}

/**
 * Calls the backend API.
 *
 * On `401` it refreshes the token once and retries; if that fails the session is treated as expired.
 *
 * @param path - path below `/api/v1`, starting with `/`
 * @param options - method, body, query and headers
 * @returns the parsed JSON body
 * @throws ApiError for non-2xx responses and network failures
 * @example
 * const page = await apiRequest<Page<DocumentView>>("/documents", { query: { page: 0, size: 20 } });
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const url = buildUrl(path, options.query);
  let response = await send(url, options, (await tokenSource?.getAccessToken()) ?? null);

  if (response.status === 401 && tokenSource) {
    const refreshed = await tokenSource.refreshAccessToken();
    if (refreshed) response = await send(url, options, refreshed);
    if (response.status === 401) tokenSource.onSessionExpired();
  }

  if (!response.ok) throw await toApiError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
