"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Stethoscope } from "lucide-react";

import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "首页" },
  { href: "/intake", label: "开始评估" },
  { href: "/admin", label: "管理后台" }
] as const;

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-mist text-ink">
      <header className="border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3 font-semibold text-ink">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand/10 text-brand">
              <Stethoscope className="h-5 w-5" />
            </span>
            <span>
              医学考研院校推荐
              <span className="block text-xs font-normal text-slate">院校推荐与尽调助手 MVP</span>
            </span>
          </Link>
          <nav className="flex items-center gap-1 rounded-full border border-line bg-mist p-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-4 py-2 text-sm transition",
                  pathname === item.href ? "bg-white text-ink shadow-sm" : "text-slate hover:text-ink"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
