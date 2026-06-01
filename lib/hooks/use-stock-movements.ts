"use client";

import { useCallback, useEffect, useState } from "react";

import { STOCK_MOVEMENT_COLUMNS } from "@/lib/stock/constants";
import type { StockMovement } from "@/lib/stock/types";
import { notify } from "@/lib/notify";
import { supabase } from "@/lib/supabase/client";

const DEFAULT_LIMIT = 25;

export function useStockMovements(limit = DEFAULT_LIMIT) {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from("stock_movements")
      .select(STOCK_MOVEMENT_COLUMNS)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (fetchError) {
      setError(fetchError.message);
      setMovements([]);
      notify.actionFailed(fetchError.message);
    } else {
      const rows = (data ?? []).map((row) => {
        const rel = row.products as
          | { name: string; is_weight_based: boolean }
          | { name: string; is_weight_based: boolean }[]
          | null;
        return {
          ...row,
          products: Array.isArray(rel) ? (rel[0] ?? null) : rel,
        } as StockMovement;
      });
      setMovements(rows);
    }

    setLoading(false);
  }, [limit]);

  useEffect(() => {
    void load();
  }, [load]);

  return { movements, loading, error, reload: load };
}
