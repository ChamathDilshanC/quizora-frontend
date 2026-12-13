/**
 * @file upload.ts
 * @description Client-side upload rules (mirroring the backend's UploadPolicy) and the direct PUT
 * of a file to a backend-issued S3 presigned URL with progress reporting.
 *
 * The backend re-checks everything; these checks only give the user an early, clear message.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module lib/upload
 */

/** Backend default `UPLOAD_MAX_BYTES` (20 MB). */
export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

/** Longest title the backend accepts. */
export const MAX_TITLE_LENGTH = 200;

/** Longest file name the backend accepts. */
export const MAX_FILE_NAME_LENGTH = 255;

/**
 * Supported extensions and the content type the backend expects for each. The type is derived from
 * the extension, not `File.type`, because browsers report Markdown inconsistently (often empty).
 */
export const SUPPORTED_TYPES: Readonly<Record<string, string>> = {
  ".pdf": "application/pdf",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".txt": "text/plain",
  ".md": "text/markdown",
};

/** Value for an `<input type="file" accept>` attribute. */
export const ACCEPT_ATTRIBUTE = Object.keys(SUPPORTED_TYPES).join(",");

export type FileCheck = { ok: true; contentType: string; extension: string } | { ok: false; reason: string };

function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot < 0 ? "" : fileName.slice(dot).toLowerCase();
}

/**
 * Checks a file against the upload rules.
 *
 * @param file - name and size of the chosen file
 * @returns the content type to declare, or the reason the file is rejected
 */
export function checkFile(file: { name: string; size: number }): FileCheck {
  const extension = extensionOf(file.name);
  const contentType = SUPPORTED_TYPES[extension];
  if (!contentType) {
    return { ok: false, reason: "Only PDF, DOCX, TXT and Markdown (.md) files are supported." };
  }
  if (file.size <= 0) {
    return { ok: false, reason: "This file is empty." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, reason: `This file is larger than the ${MAX_UPLOAD_BYTES / (1024 * 1024)} MB limit.` };
  }
  if (file.name.length > MAX_FILE_NAME_LENGTH) {
    return {
      ok: false,
      reason: `The file name is longer than ${MAX_FILE_NAME_LENGTH} characters. Rename it and try again.`,
    };
  }
  return { ok: true, contentType, extension };
}

/**
 * Suggests a document title from a file name: the name without its extension, separators turned into
 * spaces, trimmed to {@link MAX_TITLE_LENGTH}.
 *
 * @example titleFromFileName("week_3-lecture-notes.pdf") // "week 3 lecture notes"
 */
export function titleFromFileName(fileName: string): string {
  const extension = extensionOf(fileName);
  const base = extension ? fileName.slice(0, -extension.length) : fileName;
  const title = base.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  return (title || "Untitled document").slice(0, MAX_TITLE_LENGTH);
}

/** Raised when the direct upload to storage fails. */
export class UploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UploadError";
  }
}

/**
 * Uploads a file straight to S3 with a presigned PUT URL. Uses `XMLHttpRequest` because `fetch` cannot
 * report upload progress. The signed URL covers the content type and length, so both must match exactly.
 *
 * @param url - presigned URL issued by the backend
 * @param file - the file to send
 * @param contentType - the content type declared when the URL was requested
 * @param onProgress - called with 0–100 as bytes are sent
 * @param signal - aborts the upload
 * @throws UploadError when storage rejects the file or the network fails
 */
export function putToPresignedUrl(
  url: string,
  file: Blob,
  contentType: string,
  onProgress?: (percent: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.setRequestHeader("Content-Type", contentType);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100));
    };
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) {
        onProgress?.(100);
        resolve();
      } else {
        reject(new UploadError(`Storage rejected the file (HTTP ${request.status}). Please try again.`));
      }
    };
    request.onerror = () => reject(new UploadError("The upload failed. Check your connection and try again."));
    request.onabort = () => reject(new DOMException("Upload cancelled", "AbortError"));
    signal?.addEventListener("abort", () => request.abort(), { once: true });
    request.send(file);
  });
}
