"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Rows3, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "โฮม", icon: House, active: (p: string) => p === "/" },
  { href: "/", label: "ทริป", icon: Rows3, active: (p: string) => p.startsWith("/trips") },
  { href: "/settings", label: "ตั้งค่า", icon: Settings, active: (p: string) => p === "/settings" },
];

export function BottomNav() {
  const pathname = usePathname();
  const current = pathname.match(/^\/trips\/(?!new)[^/]+/)?.[0];
  return (
    <nav className="sticky bottom-0 flex h-16 shrink-0 border-t bg-card pb-[env(safe-area-inset-bottom)]">
      {items.map(({ href, label, icon: Icon, active }) => (
        <Link
          key={label}
          href={label === "ทริป" ? (current ?? "/") : href}
          aria-current={active(pathname) ? "page" : undefined}
          className={cn("flex flex-1 flex-col items-center justify-center gap-1 text-[11px] text-muted-foreground", active(pathname) && "font-semibold text-primary")}
        >
          <Icon className="size-[22px]" aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
