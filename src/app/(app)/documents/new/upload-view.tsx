/**
 * @file upload-view.tsx
 * @description Upload a study document: choose a file, name it, then (1) request a presigned URL,
 * (2) send the file straight to storage with progress, (3) register it so processing starts. On
 * success the user lands on the document page, which shows processing progress.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module app/(app)/documents/new
 */
"use client";

import { CheckCircle1, FileText, Xmark } from "@tailgrids/icons";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { DocumentIcon } from "@/components/documents/document-icon";
import { FileDropzone } from "@/components/documents/file-dropzone";
import { PageHeader } from "@/components/layout/page-header";
import { Alert, AlertContent, AlertDescription, AlertIndicator, AlertTitle } from "@/components/tailgrids/alert";
import { Button } from "@/components/tailgrids/button";
import { Input } from "@/components/tailgrids/input";
import { Label } from "@/components/tailgrids/label";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@/components/tailgrids/progress";
import { TextField } from "@/components/tailgrids/text-field";
import { documentsApi } from "@/lib/api/endpoints";
import { describeError, formatBytes } from "@/lib/format";
import { notify } from "@/lib/notify";
import { checkFile, MAX_TITLE_LENGTH, putToPresignedUrl, titleFromFileName } from "@/lib/upload";
import { cn } from "@/utils/cn";

type Phase = "idle" | "requesting" | "uploading" | "registering";

const STEPS: Array<{ phase: Exclude<Phase, "idle">; label: string }> = [
  { phase: "requesting", label: "Preparing a secure upload" },
  { phase: "uploading", label: "Uploading the file" },
  { phase: "registering", label: "Starting processing" },
];

interface Selection {
  file: File;
  contentType: string;
}

function StepList({ phase }: { phase: Phase }) {
  const current = STEPS.findIndex((step) => step.phase === phase);
  return (
    <ol className="flex flex-col gap-2 text-sm">
      {STEPS.map((step, index) => {
        const isDone = index < current;
        const isCurrent = index === current;
        return (
          <li
            key={step.phase}
            className={cn("flex items-center gap-2.5", isDone || isCurrent ? "text-title" : "text-muted-foreground")}
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex size-5 items-center justify-center rounded-full border text-[10px] font-semibold",
                isDone
                  ? "border-success bg-success text-success-foreground"
                  : isCurrent
                    ? "border-primary"
                    : "border-border",
              )}
            >
              {isDone ? <CheckCircle1 className="size-3.5" /> : index + 1}
            </span>
            {step.label}
            <span className="sr-only">{isDone ? "(done)" : isCurrent ? "(in progress)" : "(pending)"}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function UploadView() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const titleErrorId = useId();
  const [selection, setSelection] = useState<Selection | null>(null);
  const [title, setTitle] = useState("");
  const [titleError, setTitleError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [percent, setPercent] = useState(0);
  const [failure, setFailure] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);

  // Activity keeps this page mounted after navigating away; return to a clean form next time.
  useLayoutEffect(
    () => () => {
      abort.current?.abort();
      setSelection(null);
      setTitle("");
      setPhase("idle");
      setPercent(0);
      setFailure(null);
      setFileError(null);
      setTitleError(null);
    },
    [],
  );

  const isBusy = phase !== "idle";

  const choose = (file: File) => {
    setFailure(null);
    const check = checkFile(file);
    if (!check.ok) {
      setSelection(null);
      setFileError(check.reason);
      return;
    }
    setFileError(null);
    setSelection({ file, contentType: check.contentType });
    setTitle(titleFromFileName(file.name));
    setTitleError(null);
  };

  const validateTitle = (value: string): string | null => {
    const trimmed = value.trim();
    if (!trimmed) return "Give the document a title.";
    if (trimmed.length > MAX_TITLE_LENGTH) return `Keep the title under ${MAX_TITLE_LENGTH} characters.`;
    return null;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selection || isBusy) return;
    const error = validateTitle(title);
    setTitleError(error);
    if (error) return;

    const controller = new AbortController();
    abort.current = controller;
    setFailure(null);
    setPercent(0);
    try {
      setPhase("requesting");
      const ticket = await documentsApi.requestUploadUrl({
        fileName: selection.file.name,
        contentType: selection.contentType,
        sizeBytes: selection.file.size,
      });

      setPhase("uploading");
      await putToPresignedUrl(ticket.uploadUrl, selection.file, selection.contentType, setPercent, controller.signal);

      setPhase("registering");
      const document = await documentsApi.create({ s3Key: ticket.s3Key, title: title.trim() });
      void queryClient.invalidateQueries({ queryKey: ["documents"] });
      notify.success("Upload complete", "We're processing your document now.");
      router.push(`/documents/${document.id}`);
    } catch (cause) {
      setPhase("idle");
      if (cause instanceof DOMException && cause.name === "AbortError") {
        notify.info("Upload cancelled");
        return;
      }
      setFailure(describeError(cause));
      notify.error("Upload failed", cause);
    } finally {
      abort.current = null;
    }
  };

  return (
    <>
      <PageHeader
        title="Upload a document"
        description="Add lecture notes, a paper or a handout. Once it's processed you can generate quizzes from it."
        crumbs={[{ label: "Documents", href: "/documents" }, { label: "Upload" }]}
      />

      <form onSubmit={(event) => void submit(event)} noValidate className="flex flex-col gap-6">
        {!selection ? (
          <FileDropzone onFile={choose} isDisabled={isBusy} />
        ) : (
          <div className="flex items-center gap-4 rounded-xl border border-border p-4">
            <DocumentIcon contentType={selection.contentType} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-title">{selection.file.name}</p>
              <p className="text-xs text-muted-foreground">{formatBytes(selection.file.size)}</p>
            </div>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Remove file"
              isDisabled={isBusy}
              onPress={() => {
                setSelection(null);
                setFailure(null);
              }}
            >
              <Xmark />
            </Button>
          </div>
        )}

        {fileError ? (
          <Alert variant="destructive" className="max-w-none">
            <AlertIndicator />
            <AlertContent>
              <AlertTitle level={2}>This file can&apos;t be uploaded</AlertTitle>
              <AlertDescription>{fileError}</AlertDescription>
            </AlertContent>
          </Alert>
        ) : null}

        {selection ? (
          <>
            <TextField
              value={title}
              onChange={(value) => {
                setTitle(value);
                if (titleError) setTitleError(validateTitle(value));
              }}
              onBlur={() => setTitleError(validateTitle(title))}
              isInvalid={Boolean(titleError)}
              isDisabled={isBusy}
              isRequired
              maxLength={MAX_TITLE_LENGTH}
            >
              <Label className="font-medium">Title</Label>
              <Input
                placeholder="e.g. Week 3 — Cell biology"
                aria-describedby={titleError ? titleErrorId : undefined}
              />
              {titleError ? (
                <p id={titleErrorId} className="text-sm text-destructive">
                  {titleError}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">Shown in your document list and on results.</p>
              )}
            </TextField>

            {isBusy ? (
              <div className="flex flex-col gap-4 rounded-xl border border-border p-5" aria-live="polite">
                <StepList phase={phase} />
                {phase === "uploading" ? (
                  <Progress value={percent} className="max-w-none" aria-label="Upload progress">
                    <div className="flex w-full items-center justify-between">
                      <ProgressLabel className="flex items-center gap-2 text-sm text-title">
                        <FileText aria-hidden="true" className="size-4" />
                        Uploading
                      </ProgressLabel>
                      <ProgressValue />
                    </div>
                    <ProgressTrack>
                      <ProgressIndicator />
                    </ProgressTrack>
                  </Progress>
                ) : null}
              </div>
            ) : null}

            {failure ? (
              <Alert variant="destructive" className="max-w-none">
                <AlertIndicator />
                <AlertContent>
                  <AlertTitle level={2}>Upload failed</AlertTitle>
                  <AlertDescription>{failure}</AlertDescription>
                </AlertContent>
              </Alert>
            ) : null}

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" isPending={isBusy}>
                {isBusy ? "Uploading…" : "Upload and process"}
              </Button>
              {phase === "uploading" ? (
                <Button appearance="outline" onPress={() => abort.current?.abort()}>
                  Cancel
                </Button>
              ) : null}
            </div>
          </>
        ) : null}
      </form>
    </>
  );
}
