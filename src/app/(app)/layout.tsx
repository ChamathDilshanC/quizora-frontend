/**
 * @file layout.tsx
 * @description Shell for signed-in pages: sticky header, documentation-style sidebar on large
 * screens, and a centred content column. Everything below requires sign-in.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module app/(app)
 */
import { Suspense } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { PageSkeleton } from "@/components/feedback/states";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { SiteHeader } from "@/components/layout/site-header";

function ShellSkeleton() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <PageSkeleton label="Loading your workspace" />
    </div>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <AuthGate fallback={<ShellSkeleton />}>
        <SiteHeader />
        <div className="mx-auto flex w-full max-w-screen-2xl flex-1">
          <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-64 shrink-0 overflow-y-auto border-r border-border px-4 py-8 lg:block">
            <SidebarNav />
          </aside>
          <main id="main" tabIndex={-1} className="min-w-0 flex-1 px-4 py-8 outline-none sm:px-8 lg:py-10">
            <div className="mx-auto w-full max-w-4xl">{children}</div>
          </main>
        </div>
      </AuthGate>
    </Suspense>
  );
}
