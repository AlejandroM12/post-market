"use client";

import { useCallback, useEffect, useState } from "react";

import { PRODUCT_COLUMNS } from "@/lib/products/constants";
import type { DbProduct } from "@/lib/products/types";
import { notify } from "@/lib/notify";
import { supabase } from "@/lib/supabase/client";

export function useProducts() {
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from("products")
      .select(PRODUCT_COLUMNS)
      .order("name", { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
      setProducts([]);
      notify.actionFailed(fetchError.message);
    } else {
      setProducts((data ?? []) as DbProduct[]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { products, loading, error, reload: load };
}
