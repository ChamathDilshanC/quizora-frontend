/**
 * @file app-providers.tsx
 * @description Client-side providers for the whole app: data cache, authentication, client-side
 * routing for React Aria links, and the goey-toast toaster.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/providers
 */
"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { GooeyToaster } from "goey-toast";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { RouterProvider } from "react-aria-components";
import { AuthProvider } from "@/lib/auth/auth-provider";
import { queryDefaults } from "@/lib/queries";

declare module "react-aria-components" {
  interface RouterConfig {
    routerOptions: NonNullable<Parameters<ReturnType<typeof useRouter>["push"]>[1]>;
  }
}

/**
 * Wraps the app in its providers. Links rendered by TailGrids (React Aria) navigate through the
 * Next.js router instead of reloading the page.
 *
 * Toasts honour `prefers-reduced-motion` through framer-motion's `MotionConfig`, and play no sound.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  const router = useRouter();
  // One client per browser session; created lazily so server renders never share a cache.
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: queryDefaults, mutations: { retry: false } } }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider navigate={router.push}>{children}</RouterProvider>
      </AuthProvider>
      <MotionConfig reducedMotion="user">
        <GooeyToaster position="bottom-right" theme="light" sound={false} closeButton="top-right" preset="smooth" />
      </MotionConfig>
    </QueryClientProvider>
  );
}
