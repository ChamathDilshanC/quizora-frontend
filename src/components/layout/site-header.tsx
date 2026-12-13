/**
 * @file site-header.tsx
 * @description Sticky top bar for signed-in pages: wordmark, primary navigation, the "New" upload
 * action, the account menu, and a menu button that opens the navigation sheet on small screens.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/layout
 */
"use client";

import { MenuHamburger1, Plus } from "@tailgrids/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { Button, LinkButton } from "@/components/tailgrids/button";
import { Sheet, SheetHeader, SheetTitle, SheetTrigger } from "@/components/tailgrids/sheet";
import { cn } from "@/utils/cn";
import { isActivePath, PRIMARY_NAV, UPLOAD_NAV } from "./nav-items";
import { SidebarNav } from "./sidebar-nav";
import { UserMenu } from "./user-menu";
import { Wordmark } from "./wordmark";

/** Mobile navigation sheet. Closes on navigation and when the page is hidden by Activity. */
function MobileNav() {
  const [isOpen, setOpen] = useState(false);
  // Pages stay mounted (hidden) after navigating away; never come back to an open sheet.
  useLayoutEffect(() => () => setOpen(false), []);

  return (
    <SheetTrigger isOpen={isOpen} onOpenChange={setOpen}>
      <Button variant="ghost" size="icon-sm" aria-label="Open navigation menu" className="lg:hidden">
        <MenuHamburger1 />
      </Button>
      <Sheet side="left" className="w-72 overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-base">
            <Wordmark href="/dashboard" />
          </SheetTitle>
        </SheetHeader>
        <SidebarNav onNavigate={() => setOpen(false)} />
      </Sheet>
    </SheetTrigger>
  );
}

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-14 max-w-screen-2xl items-center gap-3 px-4 sm:px-6">
        <MobileNav />
        <Wordmark href="/dashboard" className="mr-4" />
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {PRIMARY_NAV.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors",
                  active ? "text-title" : "text-muted-foreground hover:text-title",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <LinkButton href={UPLOAD_NAV.href} size="xs" className="h-9 gap-1.5 px-3">
            <Plus className="size-4" aria-hidden="true" />
            New<span className="sr-only"> document</span>
          </LinkButton>
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
