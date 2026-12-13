/**
 * @file page.tsx
 * @description Sign-in redirect target (`/auth/callback`). Register this URL as a Cognito callback URL.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module app/auth/callback
 */
import type { Metadata } from "next";
import { Suspense } from "react";
import { Spinner } from "@/components/tailgrids/spinner";
import { CallbackHandler } from "./callback-handler";

export const metadata: Metadata = { title: "Signing in", robots: { index: false } };

export default function AuthCallbackPage() {
  return (
    <main id="main" className="flex min-h-dvh items-center justify-center px-6">
      <Suspense
        fallback={
          <div role="status" className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
            <Spinner aria-label="Signing you in" />
            <p>Signing you in…</p>
          </div>
        }
      >
        <CallbackHandler />
      </Suspense>
    </main>
  );
}
