import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative grid min-h-[100dvh] place-items-center overflow-hidden px-5">
      <div className="contours absolute inset-0 bg-brand-spectrum opacity-20" />
      <div className="relative text-center">
        <p className="type-display text-[clamp(7rem,24vw,16rem)] leading-[0.8] text-charcoal">404</p>
        <p className="mt-6 text-lg text-slate-warm">This page could not be found.</p>
        <Link
          href="/"
          className="mt-8 inline-flex rounded-full bg-coral px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition hover:bg-coral-deep"
        >
          Back to the homepage
        </Link>
      </div>
    </main>
  );
}
