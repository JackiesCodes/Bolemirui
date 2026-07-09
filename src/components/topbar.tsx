"use client";

import { useState } from "react";
import { Menu, LogOut, Plus } from "lucide-react";
import Link from "next/link";
import { MobileSidebar } from "@/components/sidebar";
import { Logo } from "@/components/logo";

export function Topbar({ farmName }: { farmName: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-surface px-4 md:px-6">
        <div className="flex items-center gap-3">
          <button
            className="rounded-md p-1.5 hover:bg-surface-muted md:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="md:hidden">
            <Logo size="sm" />
          </div>
          <span className="hidden text-sm font-medium text-foreground/60 md:inline">{farmName}</span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/animals/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Animal</span>
          </Link>
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-foreground/60 hover:bg-surface-muted hover:text-foreground"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </header>
      <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}
