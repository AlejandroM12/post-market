import { CategoryVisual } from "@/components/product/category-visual";
import { cn } from "@/lib/utils";

type ProductCategoryImageProps = {
  category: string | null | undefined;
  size?: "xs" | "sm" | "md" | "lg";
  banner?: boolean;
  compactBanner?: boolean;
  className?: string;
};

const VARIANT_MAP = {
  xs: "chip",
  sm: "thumb",
  md: "md",
  lg: "lg",
} as const;

export function ProductCategoryImage({
  category,
  size = "md",
  banner = false,
  compactBanner = false,
  className,
}: ProductCategoryImageProps) {
  if (banner) {
    return (
      <CategoryVisual
        category={category}
        variant="tile"
        className={cn(
          compactBanner ? "aspect-[3/1]" : "aspect-[4/3]",
          className,
        )}
      />
    );
  }

  return (
    <CategoryVisual
      category={category}
      variant={VARIANT_MAP[size]}
      className={className}
    />
  );
}
