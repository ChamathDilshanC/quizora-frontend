/**
 * @file auth-provider.tsx
 * @description React context for the signed-in user. Loads the session from storage, keeps it in sync
 * with oidc-client-ts events, and registers the token source used by the API client.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module lib/auth
 */
"use client";

import type { User } from "oidc-client-ts";
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { setTokenSource } from "@/lib/api/client";
import { getConfig } from "@/lib/config";
import {
  displayName,
  getUserManager,
  getValidAccessToken,
  isUsable,
  refreshAccessToken,
  signIn as startSignIn,
  signOut as startSignOut,
} from "./oidc";

export type AuthStatus = "loading" | "authenticated" | "anonymous" | "error";

export interface AuthContextValue {
  status: AuthStatus;
  /** Present when `status` is `authenticated`. */
  user: { name: string; email: string | null; subject: string } | null;
  /** Explains a configuration or provider problem when `status` is `error`. */
  error: string | null;
  /** Starts sign-in and returns to `returnTo` (default: the current page) afterwards. */
  signIn(returnTo?: string): Promise<void>;
  signOut(): Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function toUserInfo(user: User): NonNullable<AuthContextValue["user"]> {
  const email = typeof user.profile.email === "string" ? user.profile.email : null;
  return { name: displayName(user), email, subject: user.profile.sub };
}

function currentPath(): string {
  return `${window.location.pathname}${window.location.search}`;
}

/**
 * Provides authentication state to the app.
 *
 * Side effects: reads `sessionStorage`, subscribes to oidc-client-ts events, and registers the API
 * client's token source. When the API reports an unrecoverable `401`, it starts a new sign-in that
 * returns to the current page.
 *
 * @example
 * <AuthProvider><App /></AuthProvider>
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  // Missing configuration is known before any effect runs, so it is part of the initial state.
  const [configError] = useState<string | null>(() => {
    try {
      getConfig();
      return null;
    } catch (cause) {
      return cause instanceof Error ? cause.message : "Sign-in is not configured.";
    }
  });
  const [status, setStatus] = useState<AuthStatus>(configError ? "error" : "loading");
  const [user, setUser] = useState<AuthContextValue["user"]>(null);
  const [error, setError] = useState<string | null>(configError);
  const redirecting = useRef(false);

  useEffect(() => {
    if (configError) return;
    let active = true;

    const apply = (next: User | null) => {
      if (!active) return;
      if (next && isUsable(next)) {
        setUser(toUserInfo(next));
        setStatus("authenticated");
      } else {
        setUser(null);
        setStatus("anonymous");
      }
    };

    const userManager = getUserManager();
    const offLoaded = userManager.events.addUserLoaded(apply);
    const offUnloaded = userManager.events.addUserUnloaded(() => apply(null));

    setTokenSource({
      getAccessToken: getValidAccessToken,
      refreshAccessToken,
      onSessionExpired: () => {
        if (redirecting.current) return;
        redirecting.current = true;
        void startSignIn(currentPath());
      },
    });

    void (async () => {
      const stored = await userManager.getUser();
      // An expired session with a refresh token can usually be renewed without a redirect.
      if (stored && !isUsable(stored) && stored.refresh_token) {
        await refreshAccessToken();
        apply(await userManager.getUser());
      } else {
        apply(stored);
      }
    })().catch(() => apply(null));

    return () => {
      active = false;
      offLoaded();
      offUnloaded();
      setTokenSource(null);
    };
  }, [configError]);

  const signIn = useCallback(async (returnTo?: string) => {
    redirecting.current = true;
    try {
      await startSignIn(returnTo ?? currentPath());
    } catch (cause) {
      redirecting.current = false;
      setError(cause instanceof Error ? cause.message : "Could not reach the sign-in service.");
      throw cause;
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await startSignOut();
    } catch {
      // If the provider's logout page is unreachable, still end the local session.
      await getUserManager().removeUser();
      router.replace("/");
    }
  }, [router]);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, error, signIn, signOut }),
    [status, user, error, signIn, signOut],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

/**
 * Reads the authentication context.
 *
 * @throws Error when used outside {@link AuthProvider}
 */
export function useAuth(): AuthContextValue {
  const context = use(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
