/**
 * @file layout.tsx
 * @description Distraction-free shell for taking a quiz: no site navigation, the page supplies its
 * own minimal header. Requires sign-in.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module app/(focus)
 */
import { Suspense } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { PageSkeleton } from "@/components/feedback/states";

function FocusSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <PageSkeleton label="Loading quiz" />
    </div>
  );
}

export default function FocusLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<FocusSkeleton />}>
      <AuthGate fallback={<FocusSkeleton />}>{children}</AuthGate>
    </Suspense>
  );
}
