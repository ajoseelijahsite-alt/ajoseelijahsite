"use client";

import {
  BookOpen,
  Briefcase,
  ChartLineUp,
  Coins,
  Compass,
  Crown,
  GlobeHemisphereEast,
  GraduationCap,
  Handshake,
  Lightbulb,
  Lightning,
  Megaphone,
  Rocket,
  ShieldCheck,
  Sparkle,
  Strategy,
  Target,
  TrendUp,
  UsersThree,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";

// Icons the admin can choose for services and reasons.
export const ICONS: Record<string, { label: string; icon: PhosphorIcon }> = {
  briefcase: { label: "Briefcase", icon: Briefcase },
  megaphone: { label: "Megaphone", icon: Megaphone },
  users: { label: "People", icon: UsersThree },
  handshake: { label: "Handshake", icon: Handshake },
  strategy: { label: "Strategy", icon: Strategy },
  crown: { label: "Crown", icon: Crown },
  chart: { label: "Growth chart", icon: ChartLineUp },
  trend: { label: "Trend up", icon: TrendUp },
  globe: { label: "Globe", icon: GlobeHemisphereEast },
  target: { label: "Target", icon: Target },
  compass: { label: "Compass", icon: Compass },
  rocket: { label: "Rocket", icon: Rocket },
  lightning: { label: "Lightning", icon: Lightning },
  shield: { label: "Shield", icon: ShieldCheck },
  coins: { label: "Coins", icon: Coins },
  book: { label: "Book", icon: BookOpen },
  education: { label: "Graduation cap", icon: GraduationCap },
  idea: { label: "Light bulb", icon: Lightbulb },
  sparkle: { label: "Sparkle", icon: Sparkle },
};

export function BrandIcon({ name, size = 22, className }: { name: string; size?: number; className?: string }) {
  const Icon = ICONS[name]?.icon ?? Sparkle;
  return <Icon size={size} weight="duotone" className={className} aria-hidden />;
}
