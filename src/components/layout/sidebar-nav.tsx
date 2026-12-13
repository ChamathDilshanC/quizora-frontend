/**
 * @file sidebar-nav.tsx
 * @description Section navigation and the user's most recent documents, shown in the desktop sidebar
 * and inside the mobile menu sheet.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/layout
 */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Skeleton } from "@/components/tailgrids/skeleton";
import { StatusDot } from "@/components/status/status-badge";
import { useDocuments } from "@/lib/queries";
import { cn } from "@/utils/cn";
import { isActivePath, PRIMARY_NAV, UPLOAD_NAV } from "./nav-items";

const RECENT_DOCUMENT_COUNT = 6;

function SectionHeading({ children }: { children: React.ReactNode }) {
  return <p className="px-2.5 pb-1.5 text-xs font-medium text-muted-foreground">{children}</p>;
}

function NavLink({
  href,
  active,
  onNavigate,
  children,
}: {
  href: string;
  active: boolean;
  onNavigate?: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onNavigate={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-9 items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors",
        active ? "bg-accent font-medium text-title" : "text-foreground hover:bg-accent hover:text-title",
      )}
    >
      {children}
    </Link>
  );
}

/**
 * Sidebar contents.
 *
 * @param onNavigate - called when a link is followed (closes the mobile sheet)
 */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const recent = useDocuments(0, RECENT_DOCUMENT_COUNT);

  return (
    <nav aria-label="Sections" className="flex flex-col gap-6">
      <div>
        <SectionHeading>Workspace</SectionHeading>
        <ul className="flex flex-col gap-0.5">
          {[...PRIMARY_NAV.slice(0, 1), UPLOAD_NAV, ...PRIMARY_NAV.slice(1)].map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <NavLink href={item.href} active={isActivePath(pathname, item.href)} onNavigate={onNavigate}>
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  {item.label}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <SectionHeading>Recent documents</SectionHeading>
        {recent.isPending ? (
          <div className="flex flex-col gap-3 px-2.5 pt-1" aria-busy="true" aria-label="Loading recent documents">
            <Skeleton className="w-4/5" />
            <Skeleton className="w-3/5" />
            <Skeleton className="w-2/3" />
          </div>
        ) : recent.isError ? (
          <p className="px-2.5 text-sm text-muted-foreground">Couldn&apos;t load documents.</p>
        ) : recent.data.items.length === 0 ? (
          <p className="px-2.5 text-sm text-muted-foreground">No documents yet.</p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {recent.data.items.map((document) => {
              const href = `/documents/${document.id}`;
              return (
                <li key={document.id}>
                  <NavLink href={href} active={pathname.startsWith(href)} onNavigate={onNavigate}>
                    <StatusDot status={document.status} />
                    <span className="truncate">{document.title}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </nav>
  );
}
