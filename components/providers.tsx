"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Droplets, Heart, Info, X } from "lucide-react";

/* ------------------------------- types ------------------------------- */
export type CartItem = {
  id: string;
  slug: string;
  title: string;
  price_cents: number;
  cover?: { colors?: string[]; seed?: number };
  format?: string;
  badge?: string;
};

type Toast = { id: number; title: string; message?: string; tone?: "success" | "info" | "error" };

type ShopContextValue = {
  cart: CartItem[];
  wishlist: string[];
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  toggleWishlist: (id: string) => void;
  isWishlisted: (id: string) => boolean;
  cartCount: number;
  cartSubtotal: number;
  toast: (t: Omit<Toast, "id">) => void;
  hydrated: boolean;
};

const ShopContext = createContext<ShopContextValue | null>(null);

const CART_KEY = "dd_cart_v1";
const WISH_KEY = "dd_wishlist_v1";

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const toastId = useRef(0);

  useEffect(() => {
    try {
      const rawCart = localStorage.getItem(CART_KEY);
      const rawWish = localStorage.getItem(WISH_KEY);
      if (rawCart) setCart(JSON.parse(rawCart));
      if (rawWish) setWishlist(JSON.parse(rawWish));
    } catch {
      /* ignore malformed storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  const toast = useCallback((t: Omit<Toast, "id">) => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev.slice(-2), { ...t, id }]);
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 3800);
  }, []);

  const addToCart = useCallback(
    (item: CartItem) => {
      setCart((prev) => (prev.some((p) => p.id === item.id) ? prev : [...prev, item]));
      toast({ title: "Added to cart", message: item.title, tone: "success" });
    },
    [toast]
  );

  const removeFromCart = useCallback((id: string) => {
    setCart((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (id: string) => {
      setWishlist((prev) => {
        const has = prev.includes(id);
        const next = has ? prev.filter((x) => x !== id) : [...prev, id];
        toast({
          title: has ? "Removed from wishlist" : "Saved to wishlist",
          tone: has ? "info" : "success",
        });
        return next;
      });
    },
    [toast]
  );

  const value = useMemo<ShopContextValue>(
    () => ({
      cart,
      wishlist,
      cartOpen,
      setCartOpen,
      addToCart,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted: (id: string) => wishlist.includes(id),
      cartCount: cart.length,
      cartSubtotal: cart.reduce((s, i) => s + i.price_cents, 0),
      toast,
      hydrated,
    }),
    [cart, wishlist, cartOpen, addToCart, removeFromCart, clearCart, toggleWishlist, toast, hydrated]
  );

  return (
    <ShopContext.Provider value={value}>
      {children}
      <ToastStack toasts={toasts} dismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
    </ShopContext.Provider>
  );
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}

/* ------------------------------- toasts ------------------------------ */
function ToastStack({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: number) => void }) {
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[120] flex w-[min(340px,calc(100vw-2rem))] flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-white/20 bg-ocean/95 px-4 py-3 text-white shadow-[0_24px_50px_-24px_rgba(6,24,46,.8)] backdrop-blur-xl"
            role="status"
          >
            <span
              className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full ${
                t.tone === "error"
                  ? "bg-rose-500/20 text-rose-300"
                  : t.tone === "info"
                    ? "bg-sky/20 text-sky"
                    : "bg-aqua/20 text-aqua"
              }`}
            >
              {t.tone === "error" ? <Info size={15} /> : t.tone === "info" ? <Heart size={15} /> : <Check size={15} />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-tight">{t.title}</p>
              {t.message && <p className="mt-0.5 truncate text-xs text-slate-soft">{t.message}</p>}
            </div>
            <button
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
              className="mt-0.5 rounded-full p-1 text-slate-soft transition hover:bg-white/10 hover:text-white"
            >
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ----------------------------- ripple clicks ------------------------- */
export function ClickRipple() {
  const reduced = useReducedMotion();
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const idRef = useRef(0);

  useEffect(() => {
    if (reduced) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest("[data-hero-area]")) return;
      const id = ++idRef.current;
      setRipples((r) => [...r.slice(-4), { id, x: event.clientX, y: event.clientY }]);
      setTimeout(() => setRipples((r) => r.filter((x) => x.id !== id)), 1100);
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, [reduced]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[60]">
      {ripples.map((r) => (
        <span
          key={r.id}
          className="absolute size-24 rounded-full border border-sky/60"
          style={{
            left: r.x - 48,
            top: r.y - 48,
            animation: "rippleOut 1s ease-out forwards",
          }}
        />
      ))}
    </div>
  );
}

/* --------------------------- section wrapper ------------------------- */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className = "",
  as = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "section" | "li";
}) {
  const reduced = useReducedMotion();
  const MotionTag = motion[as] as any;
  return (
    <MotionTag
      className={className}
      initial={reduced ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </MotionTag>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  tone = "dark",
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  align?: "center" | "left";
  tone?: "dark" | "light";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && (
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${
            tone === "light" ? "bg-white/10 text-sky" : "bg-mist text-royal"
          }`}
        >
          <Droplets size={12} />
          {eyebrow}
        </span>
      )}
      <h2
        className={`mt-4 text-[clamp(1.75rem,3.4vw,2.75rem)] font-bold ${
          tone === "light" ? "text-white" : "text-navy"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p className={`mt-3 text-base leading-relaxed ${tone === "light" ? "text-slate-soft" : "text-slate-600"}`}>
          {description}
        </p>
      )}
    </div>
  );
}
