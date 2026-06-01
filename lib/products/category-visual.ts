import type { CSSProperties } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Beef,
  Candy,
  Croissant,
  CupSoda,
  LayoutGrid,
  LeafyGreen,
  Milk,
  Package,
  Popcorn,
  SprayCan,
  Tag,
} from "lucide-react";

import type { CategoryImageSlug } from "./category-images";
import { getCategoryImageSlug } from "./category-images";
import { getDynamicCategoryVisual } from "./category-dynamic";

export type CategoryVisual = {
  icon: LucideIcon;
  bg: string;
  fg: string;
  darkBg: string;
  darkFg: string;
  label: string;
};

const VISUALS: Record<CategoryImageSlug, CategoryVisual> = {
  almacen: {
    icon: Package,
    bg: "oklch(0.95 0.04 85)",
    fg: "oklch(0.44 0.09 85)",
    darkBg: "oklch(0.27 0.04 85)",
    darkFg: "oklch(0.8 0.08 85)",
    label: "Almacén",
  },
  bebidas: {
    icon: CupSoda,
    bg: "oklch(0.94 0.04 240)",
    fg: "oklch(0.42 0.12 240)",
    darkBg: "oklch(0.26 0.05 240)",
    darkFg: "oklch(0.78 0.1 240)",
    label: "Bebidas",
  },
  lacteos: {
    icon: Milk,
    bg: "oklch(0.96 0.04 95)",
    fg: "oklch(0.45 0.1 95)",
    darkBg: "oklch(0.27 0.04 95)",
    darkFg: "oklch(0.82 0.08 95)",
    label: "Lácteos",
  },
  snacks: {
    icon: Popcorn,
    bg: "oklch(0.95 0.06 65)",
    fg: "oklch(0.48 0.13 65)",
    darkBg: "oklch(0.28 0.05 65)",
    darkFg: "oklch(0.8 0.1 65)",
    label: "Snacks",
  },
  golosinas: {
    icon: Candy,
    bg: "oklch(0.95 0.08 330)",
    fg: "oklch(0.48 0.16 330)",
    darkBg: "oklch(0.28 0.06 330)",
    darkFg: "oklch(0.82 0.12 330)",
    label: "Golosinas",
  },
  panaderia: {
    icon: Croissant,
    bg: "oklch(0.95 0.05 55)",
    fg: "oklch(0.46 0.11 55)",
    darkBg: "oklch(0.28 0.04 55)",
    darkFg: "oklch(0.82 0.09 55)",
    label: "Panadería",
  },
  verduleria: {
    icon: LeafyGreen,
    bg: "oklch(0.94 0.07 145)",
    fg: "oklch(0.4 0.13 145)",
    darkBg: "oklch(0.26 0.06 145)",
    darkFg: "oklch(0.78 0.11 145)",
    label: "Verdulería",
  },
  carniceria: {
    icon: Beef,
    bg: "oklch(0.94 0.06 25)",
    fg: "oklch(0.44 0.15 25)",
    darkBg: "oklch(0.27 0.06 25)",
    darkFg: "oklch(0.78 0.12 25)",
    label: "Carnicería",
  },
  limpieza: {
    icon: SprayCan,
    bg: "oklch(0.94 0.05 230)",
    fg: "oklch(0.42 0.11 230)",
    darkBg: "oklch(0.26 0.05 230)",
    darkFg: "oklch(0.78 0.1 230)",
    label: "Limpieza",
  },
  otros: {
    icon: LayoutGrid,
    bg: "oklch(0.94 0 0)",
    fg: "oklch(0.45 0 0)",
    darkBg: "oklch(0.26 0 0)",
    darkFg: "oklch(0.78 0 0)",
    label: "Otros",
  },
  "sin-categoria": {
    icon: Tag,
    bg: "oklch(0.93 0 0)",
    fg: "oklch(0.5 0 0)",
    darkBg: "oklch(0.25 0 0)",
    darkFg: "oklch(0.72 0 0)",
    label: "General",
  },
};

export function getCategoryVisual(category: string | null | undefined) {
  const slug = getCategoryImageSlug(category);
  if (slug === null && category?.trim()) {
    return getDynamicCategoryVisual(category);
  }
  return VISUALS[slug ?? "sin-categoria"];
}

export function categoryVisualStyle(visual: CategoryVisual): CSSProperties {
  return {
    "--cv-bg": visual.bg,
    "--cv-fg": visual.fg,
    "--cv-bg-dark": visual.darkBg,
    "--cv-fg-dark": visual.darkFg,
    backgroundColor: "var(--cv-bg)",
    color: "var(--cv-fg)",
  } as React.CSSProperties;
}
