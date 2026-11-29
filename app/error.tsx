"use client";

import Link from "next/link";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mesh-light flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="font-display text-2xl font-extrabold text-navy">Something rippled unexpectedly</h1>
      <p className="mt-2 max-w-sm text-sm text-slate-500">
        That wasn&apos;t supposed to happen. Try again — if it keeps failing, the shop team would love to know.
      </p>
      <div className="mt-5 flex gap-2">
        <button onClick={reset} className="btn btn-primary">Try again</button>
        <Link href="/contact" className="btn btn-ghost">Contact us</Link>
      </div>
    </div>
  );
}
