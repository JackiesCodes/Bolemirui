"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Beef,
  HeartPulse,
  Baby,
  Wheat,
  Wallet,
  BellRing,
  Settings,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/animals", label: "Animals", icon: Beef },
  { href: "/health", label: "Health", icon: HeartPulse },
  { href: "/breeding", label: "Breeding", icon: Baby },
  { href: "/feed", label: "Feed & Inventory", icon: Wheat },
  { href: "/finances", label: "Finances", icon: Wallet },
  { href: "/reminders", label: "Reminders", icon: BellRing },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-1 flex-col gap-1 px-3">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-primary-600 text-white shadow-sm"
                : "text-foreground/70 hover:bg-surface-muted hover:text-foreground",
            )}
          >
            <Icon className="h-4.5 w-4.5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface md:flex">
      <div className="flex h-16 items-center border-b border-border px-5">
        <Logo size="sm" />
      </div>
      <div className="flex flex-1 flex-col py-4">
        <SidebarNav />
      </div>
    </aside>
  );
}

export function MobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <aside className="absolute left-0 top-0 flex h-full w-72 flex-col bg-surface shadow-xl">
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <Logo size="sm" />
          <button onClick={onClose} className="rounded-md p-1.5 hover:bg-surface-muted" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex flex-1 flex-col py-4">
          <SidebarNav onNavigate={onClose} />
        </div>
      </aside>
    </div>
  );
}
