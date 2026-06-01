"use client";

import {
  getFilterCategories,
  UNCATEGORIZED_LABEL,
} from "@/lib/products/categories";
import type { DbProduct } from "@/lib/products/types";
import { CategoryVisual } from "@/components/product/category-visual";
import { cn } from "@/lib/utils";

type CategoryFilterProps = {
  products: DbProduct[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  size?: "default" | "large";
};

export function CategoryFilter({
  products,
  value,
  onChange,
  className,
  size = "default",
}: CategoryFilterProps) {
  const filterCategories = getFilterCategories(products);
  const hasUncategorized = products.some((p) => !p.category?.trim());

  const options = [
    { id: "all", label: "Todas", category: null as string | null },
    ...filterCategories.map((c) => ({ id: c, label: c, category: c })),
    ...(hasUncategorized
      ? [
          {
            id: UNCATEGORIZED_LABEL,
            label: UNCATEGORIZED_LABEL,
            category: null,
          },
        ]
      : []),
  ];

  const isLarge = size === "large";

  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          onClick={() => onChange(option.id)}
          className={cn(
            "inline-flex min-h-9 items-center gap-1.5 rounded-full font-semibold transition-all duration-150",
            isLarge ? "px-3 py-1.5 text-sm" : "px-2.5 py-1 text-xs font-medium",
            value === option.id
              ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
              : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          {option.id !== "all" ? (
            <CategoryVisual
              category={option.category}
              variant="chip"
            />
          ) : null}
          {option.label}
        </button>
      ))}
    </div>
  );
}
