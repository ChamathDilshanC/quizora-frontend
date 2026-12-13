/**
 * @file page-header.tsx
 * @description Page title block in the documentation style: optional breadcrumbs, a single H1, a
 * muted lead paragraph, and actions aligned to the right.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/layout
 */
"use client";

import type { ReactNode } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/tailgrids/breadcrumbs";

export interface Crumb {
  label: string;
  href?: string;
}

/**
 * @param title - the page's only H1
 * @param description - lead text under the title
 * @param crumbs - trail ending with the current page (the last crumb has no `href`)
 * @param actions - buttons shown beside the title on wide screens, below it on narrow ones
 */
export function PageHeader({
  title,
  description,
  crumbs,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  crumbs?: Crumb[];
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4">
      {crumbs && crumbs.length > 0 ? (
        <Breadcrumb>
          <BreadcrumbList>
            {crumbs.map((crumb, index) => (
              <BreadcrumbItem key={`${crumb.label}-${index}`}>
                {crumb.href ? (
                  <BreadcrumbLink href={crumb.href}>{crumb.label}</BreadcrumbLink>
                ) : (
                  <BreadcrumbPage className="max-w-[22ch] truncate sm:max-w-[40ch]">{crumb.label}</BreadcrumbPage>
                )}
              </BreadcrumbItem>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      ) : null}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight break-words text-title sm:text-3xl">
            {title}
          </h1>
          {description ? <p className="mt-2 max-w-2xl text-base text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}
