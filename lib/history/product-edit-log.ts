import { getCurrentTenantId } from "@/lib/auth/tenant";
import { supabase } from "@/lib/supabase/client";

export type ProductEditChange = {
  field: string;
  from: string;
  to: string;
};

export function buildProductEditSummary(changes: ProductEditChange[]) {
  return changes.map((c) => `${c.field}: ${c.from} → ${c.to}`).join("; ");
}

export async function logProductEdit(
  productId: string,
  productName: string,
  changes: ProductEditChange[],
) {
  if (changes.length === 0) return;

  const tenantId = await getCurrentTenantId();
  if (!tenantId) return;

  await supabase.from("product_edit_logs").insert({
    tenant_id: tenantId,
    product_id: productId,
    product_name: productName,
    summary: buildProductEditSummary(changes),
  });
}

export function collectProductEditChanges(
  product: {
    name: string;
    barcode: string | null;
    price: number;
    is_weight_based: boolean;
    category: string | null;
  },
  next: {
    name: string;
    barcode: string;
    price: number;
    isWeightBased: boolean;
    category: string | null;
  },
): ProductEditChange[] {
  const changes: ProductEditChange[] = [];

  const trimmedName = next.name.trim();
  if (product.name !== trimmedName) {
    changes.push({ field: "Nombre", from: product.name, to: trimmedName });
  }

  const nextBarcode = next.barcode.trim() || null;
  if ((product.barcode ?? null) !== nextBarcode) {
    changes.push({
      field: "Código",
      from: product.barcode ?? "—",
      to: nextBarcode ?? "—",
    });
  }

  if (Number(product.price) !== next.price) {
    changes.push({
      field: "Precio",
      from: String(product.price),
      to: String(next.price),
    });
  }

  if (product.is_weight_based !== next.isWeightBased) {
    changes.push({
      field: "Por peso",
      from: product.is_weight_based ? "Sí" : "No",
      to: next.isWeightBased ? "Sí" : "No",
    });
  }

  const nextCategory = next.category?.trim() || null;
  const prevCategory = product.category?.trim() || null;
  if (prevCategory !== nextCategory) {
    changes.push({
      field: "Categoría",
      from: prevCategory ?? "—",
      to: nextCategory ?? "—",
    });
  }

  return changes;
}
