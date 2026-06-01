import { getCurrentTenantId } from "@/lib/auth/tenant";
import { supabase } from "@/lib/supabase/client";

import {
  CSV_IMPORT_BATCH_SIZE,
  type CsvImportMode,
  type CsvProductRow,
} from "./csv-import";

export type ImportProgress = {
  done: number;
  total: number;
};

export type ImportResult = {
  ok: boolean;
  imported: number;
  failed: number;
  errorMessage?: string;
  mode?: CsvImportMode;
};

function toInsertRow(tenantId: string, row: CsvProductRow) {
  return {
    tenant_id: tenantId,
    barcode: row.barcode,
    name: row.name,
    price: row.price,
    stock: row.stock,
    is_weight_based: row.is_weight_based,
    category: row.category,
  };
}

export async function importProductRows(
  rows: CsvProductRow[],
  mode: CsvImportMode,
  onProgress?: (progress: ImportProgress) => void,
): Promise<ImportResult> {
  const tenantIdOrNull = await getCurrentTenantId();
  if (!tenantIdOrNull) {
    return {
      ok: false,
      imported: 0,
      failed: rows.length,
      errorMessage: "Sesión o perfil de negocio no configurado",
    };
  }
  const tenantId = tenantIdOrNull;

  const withBarcode = rows.filter((r) => r.barcode);
  const withoutBarcode = rows.filter((r) => !r.barcode);

  let imported = 0;
  let failed = 0;
  const total = rows.length;

  const report = (done: number) => onProgress?.({ done, total });

  async function insertBatch(batch: CsvProductRow[]) {
    const payload = batch.map((row) => toInsertRow(tenantId, row));
    const { error } = await supabase.from("products").insert(payload);
    if (error) throw error;
    imported += batch.length;
    report(imported + failed);
  }

  async function upsertBatch(batch: CsvProductRow[], ignoreDuplicates: boolean) {
    const payload = batch.map((row) => toInsertRow(tenantId, row));
    const { error } = await supabase.from("products").upsert(payload, {
      onConflict: "tenant_id,barcode",
      ignoreDuplicates,
    });
    if (error) throw error;
    imported += batch.length;
    report(imported + failed);
  }

  try {
    for (let i = 0; i < withoutBarcode.length; i += CSV_IMPORT_BATCH_SIZE) {
      const batch = withoutBarcode.slice(i, i + CSV_IMPORT_BATCH_SIZE);
      await insertBatch(batch);
    }

    for (let i = 0; i < withBarcode.length; i += CSV_IMPORT_BATCH_SIZE) {
      const batch = withBarcode.slice(i, i + CSV_IMPORT_BATCH_SIZE);
      if (mode === "insert") {
        await upsertBatch(batch, true);
      } else {
        await upsertBatch(batch, false);
      }
    }

    return { ok: true, imported, failed: 0, mode };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Error al importar productos";
    failed = rows.length - imported;
    return {
      ok: false,
      imported,
      failed,
      errorMessage: message,
      mode,
    };
  }
}

export async function logProductImport(
  productsCount: number,
  mode: CsvImportMode,
) {
  const tenantId = await getCurrentTenantId();
  if (!tenantId || productsCount <= 0) return;

  await supabase.from("product_import_logs").insert({
    tenant_id: tenantId,
    products_count: productsCount,
    import_mode: mode,
  });
}
