/**
 * @file page.tsx
 * @description Route `/documents/[id]/quiz/new`.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-13
 * @module app/(app)/documents/[id]/quiz/new
 */
import type { Metadata } from "next";
import { NewQuizView } from "./new-quiz-view";

export const metadata: Metadata = { title: "Generate a quiz" };

// Signed-in content renders only in the browser (see AuthGate), so this segment cannot be prerendered
// for an instant navigation; the layout skeleton is shown while the session and data load.
export const instant = false;

export default function NewQuizPage() {
  return <NewQuizView />;
}
