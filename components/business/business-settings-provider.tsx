"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { DEFAULT_BUSINESS_SETTINGS } from "@/lib/business/constants";
import {
  fetchBusinessSettings,
  toBusinessTicketInfo,
} from "@/lib/business/settings";
import type {
  BusinessSettings,
  BusinessTicketInfo,
} from "@/lib/business/types";

type BusinessSettingsContextValue = {
  settings: BusinessSettings;
  ticketInfo: BusinessTicketInfo;
  loading: boolean;
  reload: () => Promise<void>;
  applySettings: (next: BusinessSettings) => void;
};

const BusinessSettingsContext =
  createContext<BusinessSettingsContextValue | null>(null);

export function BusinessSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, setSettings] = useState<BusinessSettings>(
    DEFAULT_BUSINESS_SETTINGS,
  );
  const [ticketInfo, setTicketInfo] = useState<BusinessTicketInfo>(
    toBusinessTicketInfo(DEFAULT_BUSINESS_SETTINGS),
  );
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await fetchBusinessSettings();
    setSettings(data);
    setTicketInfo(toBusinessTicketInfo(data));
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const applySettings = useCallback((next: BusinessSettings) => {
    setSettings(next);
    setTicketInfo(toBusinessTicketInfo(next));
  }, []);

  const value = useMemo(
    () => ({
      settings,
      ticketInfo,
      loading,
      reload: load,
      applySettings,
    }),
    [settings, ticketInfo, loading, load, applySettings],
  );

  return (
    <BusinessSettingsContext.Provider value={value}>
      {children}
    </BusinessSettingsContext.Provider>
  );
}

export function useBusinessSettings() {
  const ctx = useContext(BusinessSettingsContext);
  if (!ctx) {
    throw new Error(
      "useBusinessSettings debe usarse dentro de BusinessSettingsProvider",
    );
  }
  return ctx;
}
