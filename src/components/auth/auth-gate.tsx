/**
 * @file auth-gate.tsx
 * @description Renders its children only for a signed-in user; otherwise starts sign-in and returns
 * to the requested page afterwards.
 *
 * The session lives in `sessionStorage`, which the server cannot read, so the gate renders only in the
 * browser (`use(browser())`). Place it inside a `<Suspense>` boundary whose fallback is a skeleton.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/auth
 */
"use client";

import { use, useEffect, type ReactNode } from "react";
import { browser } from "react-dom";
import { Alert, AlertContent, AlertDescription, AlertIndicator, AlertTitle } from "@/components/tailgrids/alert";
import { Spinner } from "@/components/tailgrids/spinner";
import { useAuth } from "@/lib/auth/auth-provider";

function CenteredStatus({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] flex-1 flex-col items-center justify-center gap-3 px-6 text-center text-sm text-muted-foreground"
    >
      {children}
    </div>
  );
}

/**
 * @param children - protected content
 * @param fallback - shown while the session is being restored
 */
export function AuthGate({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  use(browser("The sign-in session is stored in sessionStorage, which only exists in the browser."));
  const { status, error, signIn } = useAuth();

  useEffect(() => {
    if (status === "anonymous") void signIn().catch(() => undefined);
  }, [status, signIn]);

  if (status === "authenticated") return <>{children}</>;
  if (status === "loading") return <>{fallback}</>;
  if (status === "error" || error) {
    return (
      <div className="mx-auto w-full max-w-lg px-6 py-24">
        <Alert variant="destructive">
          <AlertIndicator />
          <AlertContent>
            <AlertTitle level={1}>Sign-in is unavailable</AlertTitle>
            <AlertDescription>
              {error ?? "The sign-in service could not be reached. Please try again later."}
            </AlertDescription>
          </AlertContent>
        </Alert>
      </div>
    );
  }
  return (
    <CenteredStatus>
      <Spinner size="md" aria-label="Redirecting to sign in" />
      <p>Redirecting you to sign in…</p>
    </CenteredStatus>
  );
}
