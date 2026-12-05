import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";
import { Magnetic } from "@/components/motion/primitives";
import { SmartLink } from "./SmartLink";

type Variant = "primary" | "light" | "ghost" | "ghost-light" | "dark";

const styles: Record<Variant, string> = {
  primary: "bg-coral text-white shadow-glow hover:bg-coral-deep",
  light: "bg-white text-charcoal shadow-soft hover:bg-rose-mist",
  dark: "bg-charcoal text-white hover:bg-black/85",
  ghost: "border border-charcoal/15 bg-white/70 text-charcoal backdrop-blur hover:border-coral/40 hover:text-coral",
  "ghost-light": "border border-white/55 bg-white/10 text-white backdrop-blur hover:bg-white/20",
};

export function Button({
  href,
  children,
  variant = "primary",
  arrow = true,
  className = "",
  magnetic = true,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  arrow?: boolean;
  className?: string;
  magnetic?: boolean;
}) {
  const link = (
    <SmartLink
      href={href}
      className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full px-6 py-3.5 text-sm font-semibold transition-[background-color,color,border-color,transform] duration-300 active:scale-[0.97] ${styles[variant]} ${className}`}
    >
      <span className="relative z-10">{children}</span>
      {arrow ? (
        <span className="relative z-10 grid size-5 place-items-center overflow-hidden">
          <ArrowUpRight
            size={16}
            weight="bold"
            className="transition-transform duration-500 ease-[var(--ease-expo)] group-hover:-translate-y-5 group-hover:translate-x-5"
          />
          <ArrowUpRight
            size={16}
            weight="bold"
            className="absolute -translate-x-5 translate-y-5 transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-0 group-hover:translate-y-0"
          />
        </span>
      ) : null}
    </SmartLink>
  );
  return magnetic ? <Magnetic>{link}</Magnetic> : link;
}
