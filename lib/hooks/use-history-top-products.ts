import { useCallback, useEffect, useState } from "react";

import {
  fetchTopSellingProducts,
  type TopSellingProduct,
} from "@/lib/history/api";
import { notify } from "@/lib/notify";

export function useHistoryTopProducts(fromDate: string, toDate: string) {
  const [products, setProducts] = useState<TopSellingProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchTopSellingProducts(fromDate, toDate);
      setProducts(data);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Error al cargar productos más vendidos";
      setError(message);
      setProducts([]);
      notify.actionFailed(message);
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    void load();
  }, [load]);

  return { products, loading, error, reload: load };
}
