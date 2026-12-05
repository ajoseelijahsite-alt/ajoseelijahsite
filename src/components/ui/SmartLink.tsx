import NextLink from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";

export function isExternal(href: string) {
  return /^(https?:)?\/\//.test(href);
}

/**
 * Renders the right kind of link for whatever an editor typed:
 * internal routes, in-page anchors, external sites, tel:, mailto: and WhatsApp.
 */
export function SmartLink({
  href,
  children,
  ...rest
}: { href: string; children: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  if (!href) return <span className={rest.className}>{children}</span>;
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    );
  }
  if (/^(tel:|mailto:|sms:)/.test(href) || href.startsWith("#")) {
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <NextLink href={href} {...rest}>
      {children}
    </NextLink>
  );
}

export function whatsappLink(number: string, message?: string) {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export function telLink(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
