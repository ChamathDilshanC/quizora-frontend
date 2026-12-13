/**
 * @file auth-actions.tsx
 * @description Sign-in / dashboard buttons on the public pages, reflecting the current session.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/landing
 */
"use client";

import { ArrowRight } from "@tailgrids/icons";
import { useState } from "react";
import { Button, LinkButton } from "@/components/tailgrids/button";
import { useAuth } from "@/lib/auth/auth-provider";
import { notify } from "@/lib/notify";

/**
 * @param variant - `header` shows compact buttons; `hero` shows the large call to action
 */
export function AuthActions({ variant }: { variant: "header" | "hero" }) {
  const { status, signIn } = useAuth();
  const [isPending, setPending] = useState(false);

  const start = async () => {
    setPending(true);
    try {
      await signIn("/dashboard");
    } catch (error) {
      setPending(false);
      notify.error("Couldn't open sign-in", error);
    }
  };

  if (status === "authenticated") {
    return (
      <LinkButton
        href="/dashboard"
        size={variant === "hero" ? "default" : "xs"}
        className={variant === "header" ? "h-9 px-3.5" : undefined}
      >
        Open dashboard
        <ArrowRight aria-hidden="true" className={variant === "header" ? "size-4" : undefined} />
      </LinkButton>
    );
  }

  if (variant === "header") {
    return (
      <Button size="xs" className="h-9 px-3.5" isPending={isPending} onPress={() => void start()}>
        Sign in
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button isPending={isPending} onPress={() => void start()}>
        Get started — it&apos;s free
        <ArrowRight aria-hidden="true" />
      </Button>
      <LinkButton href="#how-it-works" variant="default" appearance="outline">
        How it works
      </LinkButton>
    </div>
  );
}
