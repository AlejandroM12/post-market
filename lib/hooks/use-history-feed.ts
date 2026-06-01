import { useCallback, useEffect, useState } from "react";

import { fetchHistoryFeed } from "@/lib/history/api";
import {
  HISTORY_PAGE_SIZE,
  type HistoryEntry,
  type HistoryKindFilter,
} from "@/lib/history/constants";
import type { PaymentMethod } from "@/lib/payments/constants";
import { notify } from "@/lib/notify";

export function useHistoryFeed(params: {
  kind: HistoryKindFilter;
  fromDate: string;
  toDate: string;
  page: number;
  paymentMethod?: PaymentMethod | null;
}) {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await fetchHistoryFeed({
        kind: params.kind,
        fromDate: params.fromDate,
        toDate: params.toDate,
        page: params.page,
        pageSize: HISTORY_PAGE_SIZE,
        paymentMethod: params.paymentMethod,
      });
      setEntries(result.entries);
      setTotalCount(result.totalCount);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Error al cargar historial";
      setError(message);
      setEntries([]);
      setTotalCount(0);
      notify.actionFailed(message);
    } finally {
      setLoading(false);
    }
  }, [
    params.kind,
    params.fromDate,
    params.toDate,
    params.page,
    params.paymentMethod,
  ]);

  useEffect(() => {
    void load();
  }, [load]);

  return { entries, totalCount, loading, error, reload: load };
}
