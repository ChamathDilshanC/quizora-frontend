/**
 * @file page.tsx
 * @description Route `/attempts/[id]`: results of a submitted quiz.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-13
 * @module app/(app)/attempts/[id]
 */
import type { Metadata } from "next";
import { AttemptView } from "./attempt-view";

export const metadata: Metadata = { title: "Results" };

// Signed-in content renders only in the browser (see AuthGate), so this segment cannot be prerendered
// for an instant navigation; the layout skeleton is shown while the session and data load.
export const instant = false;

export default function AttemptPage() {
  return <AttemptView />;
}
