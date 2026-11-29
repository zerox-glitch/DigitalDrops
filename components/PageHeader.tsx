import Link from "next/link";
import { MicroDrop } from "./WaterDrop";

export function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumb,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumb?: { label: string; href?: string }[];
}) {
  return (
    <section className="relative overflow-hidden border-b border-mist bg-gradient-to-br from-navy via-ocean to-royal pb-12 pt-12 text-white sm:pb-16 sm:pt-16">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-16 top-0 size-72 rounded-full bg-royal/40 blur-[100px]" />
        <div className="absolute right-0 top-10 size-80 rounded-full bg-sky/20 blur-[110px]" />
        <div className="absolute bottom-0 left-1/2 size-64 rounded-full bg-aqua/10 blur-[90px]" />
      </div>
      <div className="container-drops relative">
        {breadcrumb && (
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
            {breadcrumb.map((crumb, i) => (
              <span key={crumb.label} className="flex items-center gap-2">
                {i > 0 && <span className="text-slate-600">/</span>}
                {crumb.href ? (
                  <Link href={crumb.href} className="transition hover:text-sky">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-slate-300">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        {eyebrow && (
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-sky">
            <MicroDrop size={10} color="#22D3EE" />
            {eyebrow}
          </span>
        )}
        <h1 className="mt-3 max-w-2xl font-display text-[clamp(1.9rem,4.2vw,3rem)] font-extrabold">{title}</h1>
        {description && <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">{description}</p>}
      </div>
    </section>
  );
}
