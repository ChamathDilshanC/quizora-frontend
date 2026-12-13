/**
 * @file page.tsx
 * @description Route `/history`.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-13
 * @module app/(app)/history
 */
import type { Metadata } from "next";
import { HistoryView } from "./history-view";

export const metadata: Metadata = { title: "History" };

// Signed-in content renders only in the browser (see AuthGate), so this segment cannot be prerendered
// for an instant navigation; the layout skeleton is shown while the session and data load.
export const instant = false;

export default function HistoryPage() {
  return <HistoryView />;
}
