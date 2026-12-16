"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenText,
  CalendarClock,
  Home,
  LibraryBig,
  Map,
  Plus,
  Settings2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "工作台", icon: Home },
  { href: "/tasks", label: "学习空间", icon: LibraryBig },
  { href: "/history", label: "全部笔记", icon: CalendarClock },
  { href: "/plans", label: "学习计划", icon: Map },
  { href: "/settings", label: "设置", icon: Settings2 },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[252px] flex-col bg-gradient-to-b from-abyss to-ink px-5 py-6 text-white lg:flex">
        <Link href="/" className="group flex items-center gap-3 px-2">
          <span className="grid size-11 place-items-center rounded-2xl bg-gold text-ink shadow-lift">
            <BookOpenText className="size-5" strokeWidth={2.2} />
          </span>
          <span className="font-display text-xl font-bold tracking-wide">学迹</span>
        </Link>

        <Link
          href="/logs/new"
          className="mt-9 flex h-12 items-center justify-center gap-2 rounded-2xl bg-gold text-sm font-semibold text-ink hover:bg-gold/85"
        >
          <Plus className="size-4" />
          新建笔记
        </Link>

        <nav className="mt-8 space-y-1.5">
          {navItems.slice(0, 4).map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex h-11 items-center gap-3 rounded-xl px-3 text-sm text-white/65 hover:bg-white/10 hover:text-white",
                  active && "bg-white/15 text-white",
                )}
              >
                <item.icon
                  className={cn("size-[18px]", active && "text-gold")}
                  strokeWidth={active ? 2.2 : 1.8}
                />
                {item.label}
                {active && (
                  <span className="ml-auto size-1.5 rounded-full bg-gold" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto">
          <Link
            href="/settings"
            className={cn(
              "flex h-11 items-center gap-3 rounded-xl px-3 text-sm text-white/60 hover:bg-white/10 hover:text-white",
              pathname.startsWith("/settings") && "bg-white/15 text-white",
            )}
          >
            <Settings2 className="size-[18px]" />
            设置与数据
          </Link>
        </div>
      </aside>

      <nav className="fixed inset-x-3 bottom-3 z-50 grid grid-cols-5 rounded-[1.4rem] border border-line/30 bg-abyss/95 px-2 py-2 text-white shadow-lift backdrop-blur lg:hidden">
        {navItems.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 rounded-xl py-1.5 text-[9px] text-white/50",
                active && "bg-gold/20 text-gold",
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
