/**
 * @file lib.test.ts
 * @description Tests for configuration parsing, upload rules, display formatting, quiz drafts and
 * sign-in return-path safety.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module lib
 */
import { describe, expect, it } from "vitest";
import { ApiError } from "./api/client";
import { safeReturnTo } from "./auth/oidc";
import { parseConfig } from "./config";
import { describeError, formatBytes, formatWait, optionLetter, scorePercent } from "./format";
import { emptyDraft, parseDraft, toSubmission } from "./quiz-draft";
import { checkFile, MAX_UPLOAD_BYTES, titleFromFileName } from "./upload";

describe("parseConfig", () => {
  it("names every missing required variable", () => {
    expect(() => parseConfig({})).toThrow(
      "Missing configuration: NEXT_PUBLIC_API_BASE_URL, NEXT_PUBLIC_AUTH_ISSUER, NEXT_PUBLIC_AUTH_CLIENT_ID",
    );
  });

  it("trims trailing slashes and applies the default scope", () => {
    const config = parseConfig({
      NEXT_PUBLIC_API_BASE_URL: "http://localhost:8081/",
      NEXT_PUBLIC_AUTH_ISSUER: "http://localhost:8090/default/",
      NEXT_PUBLIC_AUTH_CLIENT_ID: "quizora-local",
    });
    expect(config).toEqual({
      apiBaseUrl: "http://localhost:8081",
      authIssuer: "http://localhost:8090/default",
      authClientId: "quizora-local",
      authScope: "openid email profile",
      authLogoutEndpoint: "",
    });
  });
});

describe("checkFile", () => {
  it("derives the content type from the extension, case-insensitively", () => {
    expect(checkFile({ name: "Notes.MD", size: 10 })).toEqual({
      ok: true,
      contentType: "text/markdown",
      extension: ".md",
    });
    expect(checkFile({ name: "paper.pdf", size: 10 })).toMatchObject({ ok: true, contentType: "application/pdf" });
  });

  it("rejects unsupported types, empty files and files over the limit", () => {
    expect(checkFile({ name: "slides.pptx", size: 10 })).toMatchObject({ ok: false });
    expect(checkFile({ name: "empty.txt", size: 0 })).toEqual({ ok: false, reason: "This file is empty." });
    expect(checkFile({ name: "big.pdf", size: MAX_UPLOAD_BYTES + 1 })).toMatchObject({ ok: false });
    expect(checkFile({ name: "max.pdf", size: MAX_UPLOAD_BYTES })).toMatchObject({ ok: true });
  });
});

describe("titleFromFileName", () => {
  it("drops the extension and turns separators into spaces", () => {
    expect(titleFromFileName("week_3-lecture--notes.pdf")).toBe("week 3 lecture notes");
  });

  it("falls back when nothing is left", () => {
    expect(titleFromFileName(".md")).toBe("Untitled document");
  });
});

describe("format", () => {
  it("formats sizes", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(20 * 1024 * 1024)).toBe("20 MB");
  });

  it("computes whole percentages and handles an empty quiz", () => {
    expect(scorePercent(7, 10)).toBe(70);
    expect(scorePercent(2, 3)).toBe(67);
    expect(scorePercent(0, 0)).toBe(0);
  });

  it("describes waits in coarse units", () => {
    expect(formatWait(30)).toBe("a minute");
    expect(formatWait(600)).toBe("10 minutes");
    expect(formatWait(5400)).toBe("2 hours");
  });

  it("maps option indexes to letters", () => {
    expect([0, 1, 2, 3].map(optionLetter)).toEqual(["A", "B", "C", "D"]);
  });

  it("explains rate limits with the reset time", () => {
    const error = new ApiError({ status: 429, title: "Too Many Requests", retryAfterSeconds: 7200 });
    expect(describeError(error)).toBe("You've reached today's limit. Try again in 2 hours.");
  });

  it("prefers the server's detail for client errors", () => {
    const error = new ApiError({ status: 409, title: "Conflict", detail: "The document is not ready yet" });
    expect(describeError(error)).toBe("The document is not ready yet");
  });

  it("never shows server internals for 5xx errors", () => {
    const error = new ApiError({ status: 500, title: "Internal Server Error", detail: "NullPointerException at ..." });
    expect(describeError(error)).toBe("The server hit an unexpected error. Please try again.");
  });
});

describe("quiz drafts", () => {
  const ids = ["q1", "q2", "q3"];
  // A fake, low-entropy key: real keys are random UUIDs from crypto.randomUUID().
  const draftKey = "draft-test-0000";

  it("keeps only valid answers for this quiz's questions", () => {
    const raw = JSON.stringify({
      answers: { q1: 2, q2: 7, q3: 1.5, other: 1 },
      currentIndex: 9,
      idempotencyKey: draftKey,
    });
    expect(parseDraft(raw, ids)).toEqual({
      answers: { q1: 2 },
      currentIndex: 2,
      idempotencyKey: draftKey,
    });
  });

  it("discards malformed drafts and keys the backend would reject", () => {
    expect(parseDraft("not json", ids)).toBeNull();
    expect(parseDraft(JSON.stringify({ answers: {}, currentIndex: 0, idempotencyKey: "short" }), ids)).toBeNull();
    expect(parseDraft(null, ids)).toBeNull();
  });

  it("creates drafts with a backend-compatible idempotency key", () => {
    expect(emptyDraft().idempotencyKey).toMatch(/^[A-Za-z0-9_-]{8,100}$/);
  });

  it("submits every question in order, with null for unanswered ones", () => {
    expect(toSubmission(ids, { q2: 3 })).toEqual({
      answers: [
        { questionId: "q1", selectedIndex: null },
        { questionId: "q2", selectedIndex: 3 },
        { questionId: "q3", selectedIndex: null },
      ],
    });
  });
});

describe("safeReturnTo", () => {
  it("accepts local paths", () => {
    expect(safeReturnTo("/documents/42?tab=quizzes")).toBe("/documents/42?tab=quizzes");
  });

  it("rejects other origins, protocol-relative URLs and non-strings", () => {
    expect(safeReturnTo("https://evil.example/")).toBe("/dashboard");
    expect(safeReturnTo("//evil.example/")).toBe("/dashboard");
    expect(safeReturnTo("/\\evil.example")).toBe("/dashboard");
    expect(safeReturnTo(undefined)).toBe("/dashboard");
  });

  it("never returns to the callback route itself", () => {
    expect(safeReturnTo("/auth/callback?code=x")).toBe("/dashboard");
  });
});
