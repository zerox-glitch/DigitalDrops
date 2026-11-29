"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Boxes,
  ChevronRight,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Percent,
  Settings,
  Star,
  Store,
  Users,
  X,
} from "lucide-react";
import { DropShape } from "@/components/WaterDrop";
import { logoutAdmin } from "@/app/admin/auth-actions";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, owner: false },
  { href: "/admin/products", label: "Books & Cards", icon: Boxes, owner: false },
  { href: "/admin/categories", label: "Categories", icon: FolderKanban, owner: false },
  { href: "/admin/orders", label: "Orders", icon: Inbox, owner: false },
  { href: "/admin/customers", label: "Customers", icon: Users, owner: false },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3, owner: false },
  { href: "/admin/reviews", label: "Reviews", icon: Star, owner: false },
  { href: "/admin/coupons", label: "Coupons", icon: Percent, owner: true },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare, owner: false },
  { href: "/admin/content", label: "Content", icon: Store, owner: true },
  { href: "/admin/settings", label: "Settings", icon: Settings, owner: true },
];

export function AdminChrome({
  admin,
  children,
}: {
  admin: { email: string; name: string; role: "owner" | "admin" };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const nav = NAV.filter((item) => !item.owner || admin.role === "owner");

  return (
    <div className="min-h-screen bg-[#F4F8FD]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-mist bg-white lg:flex">
        <SidebarContent admin={admin} nav={nav} pathname={pathname} />
      </aside>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-navy/40 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col bg-white lg:hidden"
            >
              <SidebarContent admin={admin} nav={nav} pathname={pathname} onNavigate={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-mist bg-white/85 px-4 backdrop-blur-xl sm:px-6">
          <button
            onClick={() => setOpen(true)}
            aria-label="Open admin menu"
            className="grid size-9 place-items-center rounded-xl border border-mist text-navy lg:hidden"
          >
            <Menu size={17} />
          </button>
          <div className="min-w-0">
            <p className="truncate text-[10px] font-bold uppercase tracking-[0.18em] text-royal/60">Admin console</p>
            <h1 className="truncate font-display text-[15px] font-bold text-navy">
              {nav.find((n) => n.href === pathname)?.label ??
                (pathname.includes("/products/") ? "Product editor" : "Dashboard")}
            </h1>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-full border border-mist px-3 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-sky hover:text-royal sm:flex"
            >
              View store <ChevronRight size={12} />
            </Link>
            <span className="flex items-center gap-2 rounded-full border border-mist px-2.5 py-1.5">
              <span className="grid size-6 place-items-center rounded-full bg-gradient-to-br from-royal to-sky text-[10px] font-bold text-white">
                {(admin.name || admin.email).slice(0, 1).toUpperCase()}
              </span>
              <span className="hidden text-[11px] font-semibold text-navy sm:block">
                {admin.name || admin.email.split("@")[0]}
                <span className="ml-1 rounded-full bg-mist px-1.5 py-0.5 text-[9px] uppercase tracking-wide text-royal">
                  {admin.role}
                </span>
              </span>
            </span>
            <form action={logoutAdmin}>
              <button
                aria-label="Sign out"
                className="grid size-9 place-items-center rounded-full text-slate-500 transition hover:bg-rose-50 hover:text-rose-500"
              >
                <LogOut size={16} />
              </button>
            </form>
          </div>
        </header>
        <main className="p-4 pb-16 sm:p-6">{children}</main>
      </div>
    </div>
  );
}

function SidebarContent({
  admin,
  nav,
  pathname,
  onNavigate,
}: {
  admin: { email: string; name: string; role: string };
  nav: typeof NAV;
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <>
      <div className="flex h-16 items-center justify-between gap-2 border-b border-mist px-4">
        <Link href="/admin" className="flex items-center gap-2" onClick={onNavigate}>
          <DropShape size={28} idle />
          <span className="font-display text-sm font-extrabold text-navy">
            Digital <span className="text-gradient">Drops</span>
          </span>
        </Link>
        {onNavigate && (
          <button onClick={onNavigate} aria-label="Close menu" className="rounded-full p-1.5 text-slate-400 lg:hidden">
            <X size={16} />
          </button>
        )}
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {nav.map((item) => {
          const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                active
                  ? "bg-gradient-to-r from-royal to-bright text-white shadow-[0_10px_24px_-14px_rgba(37,99,235,.9)]"
                  : "text-slate-600 hover:bg-mist/70 hover:text-navy"
              }`}
            >
              <item.icon size={15} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-mist p-3">
        <p className="px-1 text-[10px] leading-relaxed text-slate-400">
          Session expires after 30 minutes idle. Every action is written to the audit log.
        </p>
        <form action={logoutAdmin} className="mt-2">
          <button className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] font-medium text-rose-500 transition hover:bg-rose-50">
            <LogOut size={14} /> Sign out
          </button>
        </form>
      </div>
    </>
  );
}
