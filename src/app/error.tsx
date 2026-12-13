/**
 * @file error.tsx
 * @description App-wide error boundary for unexpected rendering errors. Shows a calm message and a
 * retry; no stack traces or internal details are displayed.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module app
 */
"use client";

import { Alert, AlertContent, AlertDescription, AlertIndicator, AlertTitle } from "@/components/tailgrids/alert";
import { Button, LinkButton } from "@/components/tailgrids/button";

export default function AppError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main id="main" className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-4 px-6 py-24">
      <Alert variant="destructive">
        <AlertIndicator />
        <AlertContent>
          <AlertTitle level={1}>Something went wrong</AlertTitle>
          <AlertDescription>
            This page hit an unexpected problem. Try again, or go back to your dashboard.
          </AlertDescription>
        </AlertContent>
      </Alert>
      <div className="flex gap-2">
        <Button size="sm" onPress={() => retry()}>
          Try again
        </Button>
        <LinkButton href="/dashboard" size="sm" appearance="outline">
          Go to dashboard
        </LinkButton>
      </div>
    </main>
  );
}
