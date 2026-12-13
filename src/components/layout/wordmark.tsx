/**
 * @file wordmark.tsx
 * @description The text wordmark "Quizora AI" (no logo exists; see DESIGN_SYSTEM.md).
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/layout
 */
import Link from "next/link";
import { cn } from "@/utils/cn";

/**
 * Links to `href` with the product name. The "AI" suffix is visually muted but part of the
 * accessible name.
 */
export function Wordmark({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-1 rounded-md text-[15px] font-semibold tracking-tight text-title",
        className,
      )}
    >
      Quizora <span className="text-muted-foreground">AI</span>
    </Link>
  );
}
