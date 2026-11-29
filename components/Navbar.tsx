"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { useShop } from "./providers";

export type NavUser = { id: string; name: string; email: string } | null;

const LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({
  user,
  announcement,
  announcementEnabled,
}: {
  user: NavUser;
  announcement: string;
  announcementEnabled: boolean;
}) {
  const pathname = usePathname();
  const { cartCount, setCartOpen, wishlist } = useShop();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [bump, setBump] = useState(0);
  const prevCount = useRef(cartCount);

  useEffect(() => {
    if (cartCount > prevCount.current) setBump((b) => b + 1);
    prevCount.current = cartCount;
  }, [cartCount]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!searchOpen) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSearchOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.products ?? []);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const isDark = pathname === "/" && !scrolled;

  return (
    <>
      {announcementEnabled && announcement && (
        <div className="relative z-40 overflow-hidden bg-gradient-to-r from-royal via-bright to-aqua text-white">
          <div className="container-drops flex items-center justify-center gap-2 py-1.5 text-center text-[11px] font-medium tracking-wide sm:text-xs">
            <span className="inline-block size-1.5 animate-pulse rounded-full bg-white" />
            {announcement}
          </div>
        </div>
      )}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "glass border-b border-mist/60 shadow-[0_10px_30px_-24px_rgba(6,24,46,.6)]"
            : isDark
              ? "bg-transparent"
              : "bg-white/70 backdrop-blur-md"
        }`}
      >
        <nav className="container-drops flex h-[68px] items-center justify-between gap-3" aria-label="Main">
          <Logo tone={isDark ? "light" : "dark"} />

          <ul className="hidden items-center gap-1 lg:flex">
            {LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(link.href + "/");
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`relative rounded-full px-3.5 py-2 text-sm font-medium transition ${
                      isDark
                        ? active
                          ? "text-white"
                          : "text-white/75 hover:text-white"
                        : active
                          ? "text-royal"
                          : "text-slate-600 hover:text-navy"
                    }`}
                  >
                    {link.label}
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 -z-10 rounded-full bg-sky/12"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className={`grid size-10 place-items-center rounded-full transition ${
                isDark ? "text-white/80 hover:bg-white/10 hover:text-white" : "text-slate-600 hover:bg-mist hover:text-navy"
              }`}
            >
              <Search size={18} />
            </button>
            <Link
              href="/account/wishlist"
              aria-label={`Wishlist${wishlist.length ? ` (${wishlist.length} items)` : ""}`}
              className={`relative hidden size-10 place-items-center rounded-full transition sm:grid ${
                isDark ? "text-white/80 hover:bg-white/10 hover:text-white" : "text-slate-600 hover:bg-mist hover:text-navy"
              }`}
            >
              <Heart size={18} />
              {wishlist.length > 0 && (
                <span className="absolute right-1 top-1 size-2 rounded-full bg-rose-500 ring-2 ring-white/70" />
              )}
            </Link>
            <button
              onClick={() => setCartOpen(true)}
              aria-label={`Open cart${cartCount ? `, ${cartCount} items` : ""}`}
              className={`relative grid size-10 place-items-center rounded-full transition ${
                isDark ? "text-white/80 hover:bg-white/10 hover:text-white" : "text-slate-600 hover:bg-mist hover:text-navy"
              }`}
            >
              <ShoppingBag size={18} />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    key={bump}
                    initial={{ scale: 0.4 }}
                    animate={{ scale: [0.4, 1.35, 1] }}
                    exit={{ scale: 0 }}
                    transition={{ duration: 0.45 }}
                    className="absolute -right-0.5 -top-0.5 grid min-w-[18px] place-items-center rounded-full bg-gradient-to-br from-bright to-sky px-1 text-[10px] font-bold text-white shadow"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {user ? (
              <Link
                href="/account"
                className={`ml-1 hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition sm:flex ${
                  isDark
                    ? "border-white/25 text-white hover:border-sky hover:bg-white/10"
                    : "border-mist bg-white text-navy hover:border-sky"
                }`}
              >
                <span className="grid size-6 place-items-center rounded-full bg-gradient-to-br from-bright to-sky text-[10px] font-bold text-white">
                  {(user.name || user.email).slice(0, 1).toUpperCase()}
                </span>
                {user.name?.split(" ")[0] || "Account"}
              </Link>
            ) : (
              <Link
                href="/account/login"
                className={`ml-1 hidden items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition sm:flex ${
                  isDark
                    ? "bg-white text-navy hover:bg-mist"
                    : "bg-navy text-white hover:bg-ocean"
                }`}
              >
                <User size={14} /> Sign In
              </Link>
            )}

            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className={`grid size-10 place-items-center rounded-full transition lg:hidden ${
                isDark ? "text-white hover:bg-white/10" : "text-navy hover:bg-mist"
              }`}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: "easeInOut" }}
              className="overflow-hidden border-t border-mist bg-white lg:hidden"
            >
              <ul className="container-drops flex flex-col py-2">
                {LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="flex items-center justify-between rounded-xl px-2 py-3 text-[15px] font-medium text-navy transition hover:bg-mist"
                    >
                      {link.label}
                      <span className="text-sky">→</span>
                    </Link>
                  </li>
                ))}
                <li className="mt-1 grid grid-cols-2 gap-2 pb-3 pt-2">
                  <Link href="/account/wishlist" className="btn btn-ghost !py-2.5 !text-xs">
                    <Heart size={14} /> Wishlist
                  </Link>
                  <Link href={user ? "/account" : "/account/login"} className="btn btn-primary !py-2.5 !text-xs">
                    <User size={14} /> {user ? "My account" : "Sign in"}
                  </Link>
                </li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {searchOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-[90] bg-navy/40 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-label="Search"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="fixed left-1/2 top-[12vh] z-[91] w-[min(640px,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-3xl border border-mist bg-white shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-mist px-5 py-4">
                <Search size={18} className="text-royal" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search ebooks, templates, presets…"
                  className="w-full bg-transparent text-[15px] text-navy outline-none placeholder:text-slate-400"
                  aria-label="Search products"
                />
                <button onClick={() => setSearchOpen(false)} aria-label="Close search" className="text-slate-400 hover:text-navy">
                  <X size={18} />
                </button>
              </div>
              <div className="max-h-[52vh] overflow-y-auto p-2">
                {!query.trim() ? (
                  <div className="px-3 py-6 text-center text-sm text-slate-500">
                    Start typing — results appear as you go.
                  </div>
                ) : searching && results.length === 0 ? (
                  <div className="space-y-2 p-2">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="skeleton h-14 rounded-xl" />
                    ))}
                  </div>
                ) : results.length === 0 ? (
                  <div className="px-3 py-6 text-center text-sm text-slate-500">
                    Nothing matched “{query}”. Try a broader word.
                  </div>
                ) : (
                  results.map((p) => (
                    <Link
                      key={p.id}
                      href={`/shop/${p.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition hover:bg-mist"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-navy">{p.title}</span>
                        <span className="block truncate text-xs text-slate-500">{p.subtitle}</span>
                      </span>
                      <span className="shrink-0 text-sm font-bold text-royal">{p.price}</span>
                    </Link>
                  ))
                )}
              </div>
              <div className="border-t border-mist px-5 py-2.5 text-[11px] text-slate-400">
                Press <kbd className="rounded border border-mist px-1">Esc</kbd> to close
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
