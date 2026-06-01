import { UNCATEGORIZED_LABEL } from "./categories";

export const CATEGORY_IMAGE_SLUGS = [
  "almacen",
  "bebidas",
  "snacks",
  "golosinas",
  "lacteos",
  "limpieza",
  "verduleria",
  "carniceria",
  "panaderia",
  "otros",
  "sin-categoria",
] as const;

export type CategoryImageSlug = (typeof CATEGORY_IMAGE_SLUGS)[number];

const EXACT_SLUG_MAP: Record<string, CategoryImageSlug> = {
  almacen: "almacen",
  almacén: "almacen",
  abarrotes: "almacen",
  bebidas: "bebidas",
  lacteos: "lacteos",
  lácteos: "lacteos",
  snacks: "snacks",
  golosinas: "golosinas",
  panaderia: "panaderia",
  panadería: "panaderia",
  verduleria: "verduleria",
  verdulería: "verduleria",
  carniceria: "carniceria",
  carnicería: "carniceria",
  fiambres: "carniceria",
  congelados: "carniceria",
  limpieza: "limpieza",
  higiene: "limpieza",
  kiosco: "otros",
  otros: "otros",
  [UNCATEGORIZED_LABEL.toLowerCase()]: "sin-categoria",
  "sin categoria": "sin-categoria",
  "sin categoría": "sin-categoria",
};

function normalizeCategoryKey(category: string) {
  return category
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

export { normalizeCategoryKey };

export function getCategoryImageSlug(
  category: string | null | undefined,
): CategoryImageSlug | null {
  if (!category?.trim()) return "sin-categoria";

  const normalized = normalizeCategoryKey(category);
  const exact = EXACT_SLUG_MAP[normalized];
  if (exact) return exact;

  if (normalized.includes("bebida") || normalized.includes("jugo")) {
    return "bebidas";
  }
  if (
    normalized.includes("lacteo") ||
    normalized.includes("leche") ||
    normalized.includes("queso")
  ) {
    return "lacteos";
  }
  if (
    normalized.includes("golosina") ||
    normalized.includes("caramelo") ||
    normalized.includes("chicle") ||
    normalized.includes("chocolate") ||
    normalized.includes("alfajor")
  ) {
    return "golosinas";
  }
  if (
    normalized.includes("snack") ||
    normalized.includes("galleta") ||
    normalized.includes("papas")
  ) {
    return "snacks";
  }
  if (normalized.includes("pan") || normalized.includes("panader")) {
    return "panaderia";
  }
  if (
    normalized.includes("verdura") ||
    normalized.includes("fruta") ||
    normalized.includes("hortaliza")
  ) {
    return "verduleria";
  }
  if (
    normalized.includes("carne") ||
    normalized.includes("carnic") ||
    normalized.includes("pollo")
  ) {
    return "carniceria";
  }
  if (
    normalized.includes("fiambre") ||
    normalized.includes("jamón") ||
    normalized.includes("jamon") ||
    normalized.includes("salchicha")
  ) {
    return "carniceria";
  }
  if (
    normalized.includes("limp") ||
    normalized.includes("higiene") ||
    normalized.includes("deterg")
  ) {
    return "limpieza";
  }
  if (
    normalized.includes("almacen") ||
    normalized.includes("abarrote") ||
    normalized.includes("arroz") ||
    normalized.includes("fideo")
  ) {
    return "almacen";
  }

  if (normalized === "otros" || normalized === "kiosco") {
    return "otros";
  }

  return null;
}

export function getCategoryImagePath(category: string | null | undefined) {
  const slug = getCategoryImageSlug(category);
  if (!slug) return "/categories/otros.webp";
  return `/categories/${slug}.webp`;
}

export function getCategoryImageAlt(category: string | null | undefined) {
  const label = category?.trim() || UNCATEGORIZED_LABEL;
  return `Categoría ${label}`;
}
