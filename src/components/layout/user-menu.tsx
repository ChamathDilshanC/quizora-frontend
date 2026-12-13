/**
 * @file user-menu.tsx
 * @description Avatar button with the signed-in user's name and a sign-out action.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/layout
 */
"use client";

import { Exit, UserCircle1 } from "@tailgrids/icons";
import { Avatar, AvatarFallback } from "@/components/tailgrids/avatar";
import { Button } from "@/components/tailgrids/button";
import {
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/tailgrids/dropdown";
import { useAuth } from "@/lib/auth/auth-provider";

function initials(name: string): string {
  const letters = name
    .replace(/@.*/, "")
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]);
  return (letters.join("") || "?").toUpperCase();
}

/**
 * Account menu. Keyboard accessible (React Aria menu); the trigger's accessible name includes the
 * user's name. Renders nothing while signed out.
 */
export function UserMenu() {
  const { user, signOut } = useAuth();
  if (!user) return null;

  return (
    <DropdownMenuTrigger>
      <Button variant="ghost" size="icon-sm" aria-label={`Account menu for ${user.name}`} className="rounded-full p-0">
        <Avatar size="sm">
          <AvatarFallback className="bg-muted text-xs text-title">{initials(user.name)}</AvatarFallback>
        </Avatar>
      </Button>
      <DropdownMenu placement="bottom end" className="w-60 border border-border">
        <DropdownMenuGroup aria-label="Signed in as">
          <DropdownMenuLabel className="flex items-center gap-2 py-2">
            <UserCircle1 className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate text-title">{user.email ?? user.name}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onAction={() => void signOut()} textValue="Sign out" className="px-2.5 py-2">
            <Exit aria-hidden="true" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenu>
    </DropdownMenuTrigger>
  );
}
