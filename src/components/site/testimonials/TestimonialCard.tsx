"use client";

import { Star } from "@phosphor-icons/react";
import Image from "next/image";
import { useState } from "react";
import { ACCENT_GRADIENT } from "@/components/site/packages/shared";
import type { Accent, Testimonial } from "@/lib/content/schema";

const AVATAR_ACCENTS: Accent[] = ["red", "blue", "yellow", "green", "spectrum"];

export function Stars({ className = "", tone = "yellow" }: { className?: string; tone?: "yellow" | "white" }) {
  return (
    <span className={`flex gap-0.5 ${tone === "white" ? "text-white" : "text-brand-yellow"} ${className}`} aria-hidden>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} size={16} weight="fill" />
      ))}
    </span>
  );
}

/** A photo if one was added in the admin, otherwise the first letter on a brand gradient. */
export function Avatar({ item, index, size = 44 }: { item: Testimonial; index: number; size?: number }) {
  if (item.photo) {
    return (
      <span className="relative shrink-0 overflow-hidden rounded-full ring-2 ring-white" style={{ width: size, height: size }}>
        <Image src={item.photo} alt="" fill sizes={`${size}px`} className="object-cover" />
      </span>
    );
  }
  return (
    <span
      aria-hidden
      className="type-display grid shrink-0 place-items-center rounded-full text-white ring-2 ring-white"
      style={{ width: size, height: size, fontSize: size * 0.48, backgroundImage: ACCENT_GRADIENT[AVATAR_ACCENTS[index % AVATAR_ACCENTS.length]] }}
    >
      {item.name.trim().charAt(0) || "?"}
    </span>
  );
}

export function Byline({ item, index }: { item: Testimonial; index: number }) {
  return (
    <figcaption className="flex items-center gap-3">
      <Avatar item={item} index={index} />
      <span className="min-w-0 leading-tight">
        <span className="block font-semibold text-charcoal">{item.name}</span>
        {item.role ? <span className="text-[13px] text-slate-warm">{item.role}</span> : null}
      </span>
    </figcaption>
  );
}

/**
 * A testimonial styled like a message bubble, since they began as messages.
 * With `clampLines`, long quotes are cut short with a "Read more" toggle.
 */
export function TestimonialCard({ item, index, clampLines }: { item: Testimonial; index: number; clampLines?: number }) {
  const [open, setOpen] = useState(false);
  const long = clampLines !== undefined && item.quote.length > clampLines * 52;
  return (
    <figure className="flex h-full flex-col rounded-[1.6rem] rounded-tl-md border border-charcoal/8 bg-white p-6 shadow-soft transition duration-500 hover:-translate-y-1 hover:shadow-lift sm:p-7">
      <Stars />
      <blockquote
        className="mt-4 text-[15.5px] leading-relaxed text-charcoal"
        style={long && !open ? { display: "-webkit-box", WebkitLineClamp: clampLines, WebkitBoxOrient: "vertical", overflow: "hidden" } : undefined}
      >
        &ldquo;{item.quote}&rdquo;
      </blockquote>
      {long ? (
        <button type="button" onClick={() => setOpen((o) => !o)} className="mt-2 self-start text-[13px] font-semibold text-coral hover:underline">
          {open ? "Show less" : "Read more"}
        </button>
      ) : null}
      <div className="mt-auto pt-6">
        <Byline item={item} index={index} />
      </div>
    </figure>
  );
}
