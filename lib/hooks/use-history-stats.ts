import { useCallback, useEffect, useState } from "react";

import {
  fetchHistoryDailyStats,
  type HistoryDailyStat,
} from "@/lib/history/api";
import { notify } from "@/lib/notify";

export function useHistoryStats(fromDate: string, toDate: string) {
  const [stats, setStats] = useState<HistoryDailyStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchHistoryDailyStats(fromDate, toDate);
      setStats(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Error al cargar estadísticas";
      setError(message);
      setStats([]);
      notify.actionFailed(message);
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    void load();
  }, [load]);

  return { stats, loading, error, reload: load };
}
