/**
 * @file config.ts
 * @description Reads and validates the public (`NEXT_PUBLIC_*`) configuration the browser needs.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module lib/config
 */

/** Public runtime configuration. Every value here ends up in the browser bundle, so none may be secret. */
export interface AppConfig {
  /** Backend origin without a trailing slash, e.g. `http://localhost:8081`. */
  apiBaseUrl: string;
  /** OpenID Connect issuer (Cognito user pool URL, or the local mock server). */
  authIssuer: string;
  /** Public app client ID; the backend accepts only tokens issued to it. */
  authClientId: string;
  /** Space-separated OAuth scopes. */
  authScope: string;
  /**
   * Sign-out endpoint for providers whose discovery document has none (Cognito: `https://<domain>/logout`).
   * Empty means "use the discovery document".
   */
  authLogoutEndpoint: string;
}

const DEFAULT_SCOPE = "openid email profile";

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

/**
 * Builds the configuration from raw values. Kept separate from {@link getConfig} so it can be tested
 * without touching `process.env`.
 *
 * @param env - raw `NEXT_PUBLIC_*` values
 * @returns validated configuration
 * @throws Error when a required value is missing, naming every missing variable
 */
export function parseConfig(env: Record<string, string | undefined>): AppConfig {
  const required = {
    NEXT_PUBLIC_API_BASE_URL: env.NEXT_PUBLIC_API_BASE_URL,
    NEXT_PUBLIC_AUTH_ISSUER: env.NEXT_PUBLIC_AUTH_ISSUER,
    NEXT_PUBLIC_AUTH_CLIENT_ID: env.NEXT_PUBLIC_AUTH_CLIENT_ID,
  };
  const missing = Object.entries(required)
    .filter(([, value]) => !value?.trim())
    .map(([name]) => name);
  if (missing.length > 0) {
    throw new Error(`Missing configuration: ${missing.join(", ")}. See .env.example.`);
  }
  return {
    apiBaseUrl: trimTrailingSlash(required.NEXT_PUBLIC_API_BASE_URL!.trim()),
    authIssuer: trimTrailingSlash(required.NEXT_PUBLIC_AUTH_ISSUER!.trim()),
    authClientId: required.NEXT_PUBLIC_AUTH_CLIENT_ID!.trim(),
    authScope: env.NEXT_PUBLIC_AUTH_SCOPE?.trim() || DEFAULT_SCOPE,
    authLogoutEndpoint: env.NEXT_PUBLIC_AUTH_LOGOUT_ENDPOINT?.trim() ?? "",
  };
}

let cached: AppConfig | undefined;

/**
 * Returns the validated configuration. Next.js inlines `process.env.NEXT_PUBLIC_*` at build time,
 * so each variable must be referenced by its full literal name here.
 *
 * @throws Error when required configuration is missing
 */
export function getConfig(): AppConfig {
  cached ??= parseConfig({
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
    NEXT_PUBLIC_AUTH_ISSUER: process.env.NEXT_PUBLIC_AUTH_ISSUER,
    NEXT_PUBLIC_AUTH_CLIENT_ID: process.env.NEXT_PUBLIC_AUTH_CLIENT_ID,
    NEXT_PUBLIC_AUTH_SCOPE: process.env.NEXT_PUBLIC_AUTH_SCOPE,
    NEXT_PUBLIC_AUTH_LOGOUT_ENDPOINT: process.env.NEXT_PUBLIC_AUTH_LOGOUT_ENDPOINT,
  });
  return cached;
}
