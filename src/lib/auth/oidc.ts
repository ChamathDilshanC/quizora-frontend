/**
 * @file oidc.ts
 * @description OpenID Connect sign-in (authorization code flow with PKCE) against Amazon Cognito, or
 * the local mock OAuth server in development. Wraps oidc-client-ts.
 *
 * Tokens live in `sessionStorage`, so they are scoped to one tab and cleared when it closes. They are
 * never put in cookies (the API authenticates with the `Authorization` header only).
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-13
 * @module lib/auth/oidc
 */

import { UserManager, WebStorageStateStore, type User } from "oidc-client-ts";
import { getConfig } from "@/lib/config";

/** Route that receives the authorization code. Must be registered as a callback URL in Cognito. */
export const CALLBACK_PATH = "/auth/callback";

/** Refresh the access token when it has less than this many seconds left. */
const REFRESH_MARGIN_SECONDS = 60;

/** Where to go after sign-in, carried through the redirect in the OIDC `state`. */
export interface SignInState {
  returnTo: string;
}

let manager: UserManager | null = null;

/**
 * Returns the shared UserManager, creating it on first use. Browser only.
 *
 * @throws Error when called outside the browser or when configuration is missing
 */
export function getUserManager(): UserManager {
  if (typeof window === "undefined") {
    throw new Error("Authentication is only available in the browser");
  }
  if (manager) return manager;

  const config = getConfig();
  const origin = window.location.origin;
  manager = new UserManager({
    authority: config.authIssuer,
    client_id: config.authClientId,
    redirect_uri: `${origin}${CALLBACK_PATH}`,
    // Bare origin, no trailing slash: Cognito compares sign-out URLs exactly with the app client's
    // registered logout URLs (infra `auth_logout_urls`).
    post_logout_redirect_uri: origin,
    response_type: "code",
    scope: config.authScope,
    userStore: new WebStorageStateStore({ store: window.sessionStorage }),
    // Renewal uses the refresh token on demand (see getValidAccessToken); the iframe-based
    // automatic renewal would need a silent-redirect page and third-party cookies.
    automaticSilentRenew: false,
    // Cognito's userinfo endpoint is not needed: the ID token carries the email.
    loadUserInfo: false,
    // Cognito's discovery document has no end_session_endpoint; its hosted logout URL is configured instead.
    metadataSeed: config.authLogoutEndpoint ? { end_session_endpoint: config.authLogoutEndpoint } : undefined,
  });
  return manager;
}

/**
 * Only same-origin paths are accepted as a return target, so a crafted link cannot send a freshly
 * signed-in user to another site.
 *
 * @param value - candidate return path
 * @returns the path, or `/dashboard` when it is not a safe local path
 */
export function safeReturnTo(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return "/dashboard";
  }
  return value.startsWith(CALLBACK_PATH) ? "/dashboard" : value;
}

/**
 * Sends the browser to the identity provider's sign-in page.
 *
 * @param returnTo - local path to open after sign-in
 */
export async function signIn(returnTo: string): Promise<void> {
  const state: SignInState = { returnTo: safeReturnTo(returnTo) };
  await getUserManager().signinRedirect({ state });
}

/** Clears the local session and signs out at the identity provider. */
export async function signOut(): Promise<void> {
  const userManager = getUserManager();
  // Cognito's /logout expects `logout_uri`; standard providers use `post_logout_redirect_uri`.
  await userManager.signoutRedirect({ extraQueryParams: { logout_uri: window.location.origin } });
}

/** A user whose access token is missing or expired is treated as signed out. */
export function isUsable(user: User | null): boolean {
  return Boolean(user?.access_token) && user?.expired !== true;
}

/**
 * Returns an access token that is valid for at least a minute, refreshing it with the refresh token
 * when needed.
 *
 * @returns the token, or `null` when there is no session or it cannot be refreshed
 */
export async function getValidAccessToken(): Promise<string | null> {
  const userManager = getUserManager();
  const user = await userManager.getUser();
  if (!user) return null;
  const expiresIn = user.expires_in ?? 0;
  if (user.access_token && expiresIn > REFRESH_MARGIN_SECONDS) return user.access_token;
  return refreshAccessToken();
}

/**
 * Uses the refresh token to obtain a new access token.
 *
 * @returns the new token, or `null` (and the stored session removed) when refreshing fails
 */
export async function refreshAccessToken(): Promise<string | null> {
  const userManager = getUserManager();
  const user = await userManager.getUser();
  if (!user?.refresh_token) {
    await userManager.removeUser();
    return null;
  }
  try {
    const renewed = await userManager.signinSilent();
    return renewed?.access_token ?? null;
  } catch {
    // An expired or revoked refresh token means the user must sign in again.
    await userManager.removeUser();
    return null;
  }
}

/** Display name for a signed-in user: their name, email, or the subject as a last resort. */
export function displayName(user: User): string {
  const profile = user.profile;
  return (
    (typeof profile.name === "string" && profile.name) ||
    (typeof profile.email === "string" && profile.email) ||
    (typeof profile.preferred_username === "string" && profile.preferred_username) ||
    profile.sub
  );
}
