/**
 * @file nav-items.ts
 * @description Primary navigation destinations shared by the header, sidebar and mobile menu.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/layout
 */
import { DashboardSquare1, FileTextMultiple, QuestionMarkCircle, ClockThree, UploadCloud } from "@tailgrids/icons";
import type { ComponentType, SVGProps } from "react";

export interface NavItem {
  href: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;
}

export const PRIMARY_NAV: readonly NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: DashboardSquare1 },
  { href: "/documents", label: "Documents", icon: FileTextMultiple },
  { href: "/quizzes", label: "Quizzes", icon: QuestionMarkCircle },
  { href: "/history", label: "History", icon: ClockThree },
];

export const UPLOAD_NAV: NavItem = { href: "/documents/new", label: "Upload document", icon: UploadCloud };

/**
 * Whether a nav item is the current section. `/documents/new` belongs to the upload item, not to
 * Documents.
 *
 * @param pathname - current path
 * @param href - nav item target
 */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/documents" && pathname.startsWith(UPLOAD_NAV.href)) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}
