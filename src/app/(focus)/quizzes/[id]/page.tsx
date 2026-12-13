/**
 * @file page.tsx
 * @description Route `/quizzes/[id]`: take a quiz.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-13
 * @module app/(focus)/quizzes/[id]
 */
import type { Metadata } from "next";
import { QuizView } from "./quiz-view";

export const metadata: Metadata = { title: "Quiz" };

// Signed-in content renders only in the browser (see AuthGate), so this segment cannot be prerendered
// for an instant navigation; the layout skeleton is shown while the session and data load.
export const instant = false;

export default function QuizPage() {
  return <QuizView />;
}
