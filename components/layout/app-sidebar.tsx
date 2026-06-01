"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useUserProfile } from "@/components/auth/user-profile-provider";
import { BrandLogo, BrandWordmark } from "@/components/auth/brand-logo";
import { LogoutButton } from "@/components/auth/logout-button";
import { NAV_ITEMS } from "@/components/layout/nav-config";
import { AppearanceTrigger } from "@/components/settings/appearance-sheet";
import { SettingsSheet } from "@/components/settings/settings-sheet";
import { cn } from "@/lib/utils";

export function AppSidebar() {
  const pathname = usePathname();
  const { isSupervisor, roleLabel } = useUserProfile();

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.supervisorOnly || isSupervisor,
  );

  return (
    <aside className="flex h-full w-[13.5rem] shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground 2xl:w-56">
      <div className="flex items-center gap-2 border-b px-3 py-2.5">
        <BrandLogo size="sm" />
        <BrandWordmark
          className="min-w-0 flex-1"
          subtitle={roleLabel}
        />
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 p-2">
        {visibleItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-150",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                item.highlight &&
                  !isActive &&
                  "ring-1 ring-primary/20",
              )}
            >
              <Icon className="size-4 shrink-0" strokeWidth={2} />
              {item.title}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-0.5 border-t p-2">
        {isSupervisor ? <SettingsSheet /> : null}
        <AppearanceTrigger variant="sidebar" />
        <LogoutButton />
      </div>
    </aside>
  );
}
