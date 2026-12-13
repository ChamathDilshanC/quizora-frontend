/**
 * @file client.test.ts
 * @description Tests for the API client: token handling, Problem Details parsing, the single
 * refresh-and-retry on 401, and network failures.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module lib/api
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/config", () => ({
  getConfig: () => ({
    apiBaseUrl: "http://api.test",
    authIssuer: "http://issuer.test",
    authClientId: "client",
    authScope: "openid",
    authLogoutEndpoint: "",
  }),
}));

import { ApiError, apiRequest, setTokenSource, toApiError } from "./client";

function jsonResponse(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": status >= 400 ? "application/problem+json" : "application/json", ...headers },
  });
}

describe("apiRequest", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
    setTokenSource(null);
  });

  it("sends the bearer token, JSON body and query to the versioned API path", async () => {
    setTokenSource({
      getAccessToken: async () => "token-1",
      refreshAccessToken: async () => null,
      onSessionExpired: vi.fn(),
    });
    fetchMock.mockResolvedValue(jsonResponse(200, { ok: true }));

    await apiRequest("/quizzes", { method: "POST", body: { a: 1 }, query: { page: 0, skip: undefined } });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://api.test/api/v1/quizzes?page=0");
    expect(init?.method).toBe("POST");
    expect(init?.body).toBe('{"a":1}');
    expect(init?.credentials).toBe("omit");
    expect((init?.headers as Record<string, string>).Authorization).toBe("Bearer token-1");
    expect((init?.headers as Record<string, string>)["Content-Type"]).toBe("application/json");
  });

  it("turns Problem Details into an ApiError with trace ID and Retry-After", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        429,
        { title: "Too Many Requests", detail: "Daily quiz limit reached", traceId: "abc123" },
        { "retry-after": "3600" },
      ),
    );

    const error = await apiRequest("/quizzes").catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    const apiError = error as ApiError;
    expect(apiError.status).toBe(429);
    expect(apiError.isRateLimited).toBe(true);
    expect(apiError.detail).toBe("Daily quiz limit reached");
    expect(apiError.traceId).toBe("abc123");
    expect(apiError.retryAfterSeconds).toBe(3600);
  });

  it("refreshes the token once on 401 and retries with the new token", async () => {
    const onSessionExpired = vi.fn();
    setTokenSource({
      getAccessToken: async () => "expired",
      refreshAccessToken: async () => "fresh",
      onSessionExpired,
    });
    fetchMock
      .mockResolvedValueOnce(jsonResponse(401, { title: "Unauthorized" }))
      .mockResolvedValueOnce(jsonResponse(200, { id: "1" }));

    const result = await apiRequest<{ id: string }>("/documents/1");

    expect(result).toEqual({ id: "1" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect((fetchMock.mock.calls[1][1]?.headers as Record<string, string>).Authorization).toBe("Bearer fresh");
    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  it("reports an expired session when refreshing does not help", async () => {
    const onSessionExpired = vi.fn();
    setTokenSource({
      getAccessToken: async () => "expired",
      refreshAccessToken: async () => null,
      onSessionExpired,
    });
    fetchMock.mockResolvedValue(jsonResponse(401, { title: "Unauthorized" }));

    await expect(apiRequest("/documents")).rejects.toMatchObject({ status: 401 });
    expect(onSessionExpired).toHaveBeenCalledOnce();
  });

  it("reports an unreachable server as status 0", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(apiRequest("/documents")).rejects.toMatchObject({ status: 0, title: "Network error" });
  });
});

describe("toApiError", () => {
  it("falls back to the status text and the X-Trace-Id header for non-JSON errors", async () => {
    const response = new Response("oops", { status: 502, statusText: "Bad Gateway", headers: { "x-trace-id": "t-1" } });

    const error = await toApiError(response);

    expect(error.status).toBe(502);
    expect(error.title).toBe("Bad Gateway");
    expect(error.traceId).toBe("t-1");
  });
});
