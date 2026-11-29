import Link from "next/link";
import { DropShape } from "@/components/WaterDrop";

export default function NotFound() {
  return (
    <div className="mesh-light flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <DropShape size={84} idle ring />
      <p className="mt-6 font-display text-[11px] font-bold uppercase tracking-[0.3em] text-royal/70">Error 404</p>
      <h1 className="mt-2 font-display text-[clamp(1.8rem,4vw,2.8rem)] font-extrabold text-navy">
        This drop evaporated
      </h1>
      <p className="mt-3 max-w-sm text-sm text-slate-500">
        The page you were after has moved or never existed. The shop is still full of good things.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href="/shop" className="btn btn-primary">Browse the shop</Link>
        <Link href="/" className="btn btn-ghost">Back home</Link>
      </div>
    </div>
  );
}
