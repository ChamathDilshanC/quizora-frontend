/**
 * @file not-found.tsx
 * @description 404 page for unknown routes.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module app
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/layout/wordmark";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <Wordmark />
      <div>
        <p className="text-sm font-medium text-muted-foreground">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-title">Page not found</h1>
        <p className="mt-2 text-muted-foreground">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      </div>
      <div className="flex gap-3 text-sm font-medium">
        <Link
          href="/dashboard"
          className="rounded-lg bg-primary px-4 py-2.5 text-primary-foreground hover:bg-primary/85"
        >
          Go to dashboard
        </Link>
        <Link href="/" className="rounded-lg border border-border px-4 py-2.5 text-title hover:bg-accent">
          Home
        </Link>
      </div>
    </main>
  );
}
