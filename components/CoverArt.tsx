/**
 * Every product cover is generated art — no external images, so nothing can
 * break. Colours and the composition seed come from the product record and are
 * fully editable in /admin.
 */
export function CoverArt({
  product,
  className = "",
  size = "card",
}: {
  product: {
    title: string;
    category: string;
    cover?: { colors?: string[]; seed?: number };
    art_seed?: number;
    file_format?: string;
  };
  className?: string;
  size?: "card" | "hero" | "thumb" | "wide";
}) {
  const colors = product.cover?.colors?.length === 3
    ? product.cover.colors
    : ["#1D4ED8", "#22D3EE", "#06182E"];
  const seed = product.cover?.seed ?? product.art_seed ?? 1;
  const [c1, c2, c3] = colors;
  const angle = 110 + (seed % 9) * 9;
  const cx = 22 + (seed % 5) * 13;
  const cy = 12 + (seed % 4) * 16;

  const titleSize = size === "hero" ? 34 : size === "wide" ? 26 : size === "thumb" ? 15 : 24;

  return (
    <div
      className={`cover-art relative flex h-full w-full flex-col justify-between overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(${angle}deg, ${c3} 0%, ${c1} 55%, ${c2} 100%)`,
      }}
      aria-hidden
    >
      {/* layered light orbs */}
      <div
        className="absolute rounded-full"
        style={{
          width: "62%",
          aspectRatio: "1",
          left: `${cx}%`,
          top: `${cy}%`,
          transform: "translate(-50%,-50%)",
          background: `radial-gradient(circle, ${c2}bb 0%, transparent 68%)`,
          filter: "blur(6px)",
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: "48%",
          aspectRatio: "1",
          right: `${seed % 14}%`,
          bottom: `${(seed % 5) * 4}%`,
          background: `radial-gradient(circle, #ffffff40 0%, transparent 70%)`,
          filter: "blur(3px)",
        }}
      />
      {/* concentric ripple rings */}
      <svg viewBox="0 0 200 200" className="absolute -bottom-10 -right-10 h-[70%] w-[70%] opacity-40">
        {[0, 1, 2, 3].map((i) => (
          <circle
            key={i}
            cx="100"
            cy="100"
            r={26 + i * 18}
            fill="none"
            stroke="#ffffff"
            strokeOpacity={0.42 - i * 0.09}
            strokeWidth="0.9"
          />
        ))}
      </svg>
      {/* droplet mark */}
      <svg
        viewBox="0 0 64 64"
        className="absolute opacity-90"
        style={{
          width: size === "hero" ? 78 : 46,
          height: size === "hero" ? 78 : 46,
          right: "9%",
          top: "12%",
          filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.25))",
        }}
      >
        <path
          d="M32 3.5c-1.6 0-2.9 1-3.8 2.6C24.6 13 12 31.6 12 40.4 12 51.2 20.9 60 32 60s20-8.8 20-19.6c0-8.8-12.6-27.4-16.2-34.3-.9-1.6-2.2-2.6-3.8-2.6Z"
          fill="#ffffff"
          fillOpacity="0.28"
          stroke="#ffffff"
          strokeOpacity="0.7"
          strokeWidth="1.4"
        />
        <ellipse cx="23.5" cy="24" rx="3.4" ry="5.4" transform="rotate(-24 23.5 24)" fill="#fff" fillOpacity="0.7" />
      </svg>

      <div className="relative z-10 flex items-start justify-between p-4">
        <span
          className="rounded-full bg-black/25 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/90 backdrop-blur-sm"
          style={{ fontSize: size === "thumb" ? 8 : undefined }}
        >
          {product.category.replace("-", " ")}
        </span>
      </div>

      <div className="relative z-10 p-4">
        <p
          className="font-display font-extrabold leading-[1.1] text-white"
          style={{
            fontSize: titleSize,
            textShadow: "0 4px 18px rgba(6,24,46,0.35)",
            display: "-webkit-box",
            WebkitLineClamp: size === "thumb" ? 2 : 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {product.title}
        </p>
        <div className="mt-2 flex items-center gap-2">
          <span className="h-[2px] w-8 rounded-full bg-white/60" />
          <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/75">
            {product.file_format || "PDF"}
          </span>
        </div>
      </div>
    </div>
  );
}
