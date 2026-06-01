import type { LucideIcon } from "lucide-react";
import {
  Apple,
  Coffee,
  Cookie,
  Fish,
  Flame,
  IceCream,
  Leaf,
  ShoppingBag,
  Sparkles,
  Star,
  Utensils,
  Wine,
} from "lucide-react";

import type { CategoryVisual } from "./category-visual";
import { normalizeCategoryKey } from "./category-images";

const DYNAMIC_ICONS: LucideIcon[] = [
  Coffee,
  Leaf,
  Flame,
  Star,
  Sparkles,
  ShoppingBag,
  Utensils,
  Wine,
  IceCream,
  Cookie,
  Apple,
  Fish,
];

function hashCategoryName(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getDynamicCategoryVisual(category: string): CategoryVisual {
  const key = normalizeCategoryKey(category);
  const hash = hashCategoryName(key);
  const hue = hash % 360;
  const icon = DYNAMIC_ICONS[hash % DYNAMIC_ICONS.length]!;

  return {
    icon,
    bg: `oklch(0.94 0.06 ${hue})`,
    fg: `oklch(0.42 0.12 ${hue})`,
    darkBg: `oklch(0.26 0.05 ${hue})`,
    darkFg: `oklch(0.78 0.1 ${hue})`,
    label: category.trim(),
  };
}
