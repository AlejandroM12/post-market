import { useCallback, useEffect, useState } from "react";

import { fetchPaymentMethodSummary } from "@/lib/history/api";
import type { PaymentMethodSummary } from "@/lib/history/api";
import { notify } from "@/lib/notify";

export function usePaymentSummary(fromDate: string, toDate: string) {
  const [summary, setSummary] = useState<PaymentMethodSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchPaymentMethodSummary(fromDate, toDate);
      setSummary(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Error al cargar pagos";
      setError(message);
      setSummary([]);
      notify.actionFailed(message);
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    void load();
  }, [load]);

  return { summary, loading, error, reload: load };
}
