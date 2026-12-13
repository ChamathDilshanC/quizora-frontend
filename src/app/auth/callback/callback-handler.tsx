/**
 * @file callback-handler.tsx
 * @description Completes the authorization-code sign-in: exchanges the code for tokens (PKCE) and
 * returns the user to the page they asked for.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module app/auth/callback
 */
"use client";

import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { browser } from "react-dom";
import type { User } from "oidc-client-ts";
import { Alert, AlertContent, AlertDescription, AlertIndicator, AlertTitle } from "@/components/tailgrids/alert";
import { LinkButton } from "@/components/tailgrids/button";
import { Spinner } from "@/components/tailgrids/spinner";
import { getUserManager, safeReturnTo, type SignInState } from "@/lib/auth/oidc";

/**
 * The authorization code can be exchanged only once. React may run effects twice (Strict Mode) or
 * re-run them when Activity shows the route again, so the exchange is shared per URL.
 */
const exchanges = new Map<string, Promise<User>>();

function exchangeOnce(url: string): Promise<User> {
  let pending = exchanges.get(url);
  if (!pending) {
    pending = getUserManager().signinRedirectCallback(url);
    exchanges.set(url, pending);
  }
  return pending;
}

function describeCallbackError(error: unknown): string {
  const params = new URLSearchParams(window.location.search);
  const providerError = params.get("error_description") ?? params.get("error");
  if (providerError) return providerError;
  if (error instanceof Error && /state/i.test(error.message)) {
    return "This sign-in link has expired or was already used. Please sign in again.";
  }
  return "We couldn't complete sign-in. Please try again.";
}

export function CallbackHandler() {
  use(browser("Sign-in completes in the browser with the PKCE verifier kept in storage."));
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    exchangeOnce(window.location.href)
      .then((user) => {
        if (!active) return;
        const state = user.state as Partial<SignInState> | undefined;
        router.replace(safeReturnTo(state?.returnTo));
      })
      .catch((cause: unknown) => {
        if (active) setError(describeCallbackError(cause));
      });
    return () => {
      active = false;
    };
  }, [router]);

  if (error) {
    return (
      <div className="flex w-full max-w-md flex-col gap-4">
        <Alert variant="destructive">
          <AlertIndicator />
          <AlertContent>
            <AlertTitle level={1}>Sign-in failed</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </AlertContent>
        </Alert>
        <LinkButton href="/" appearance="outline" className="self-start">
          Back to the home page
        </LinkButton>
      </div>
    );
  }

  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
      <Spinner aria-label="Signing you in" />
      <p>Signing you in…</p>
    </div>
  );
}
