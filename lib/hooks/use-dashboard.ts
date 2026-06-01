"use client";

import { useCallback, useEffect, useState } from "react";

import {
  CRITICAL_STOCK_THRESHOLD,
  LOW_STOCK_THRESHOLD,
} from "@/lib/products/constants";
import { fetchDashboardData, type DashboardData } from "@/lib/dashboard/api";
import { notify } from "@/lib/notify";

export function useDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchDashboardData(
        LOW_STOCK_THRESHOLD,
        CRITICAL_STOCK_THRESHOLD,
      );
      setData(result);
    } catch (err) {
      notify.actionFailed(
        err instanceof Error ? err.message : "No se pudo cargar el dashboard",
      );
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, reload: load };
}
