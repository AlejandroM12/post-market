"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEFAULT_BUSINESS_SETTINGS } from "@/lib/business/constants";
import { saveBusinessSettings } from "@/lib/business/settings";
import type { BusinessSettings } from "@/lib/business/types";
import { useBusinessSettings } from "@/components/business/business-settings-provider";
import { notify } from "@/lib/notify";

export function BusinessSettingsPanel() {
  const { settings, loading, applySettings } = useBusinessSettings();
  const [form, setForm] = useState<BusinessSettings>(DEFAULT_BUSINESS_SETTINGS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading) {
      setForm(settings);
    }
  }, [loading, settings]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const result = await saveBusinessSettings(form);
    if (!result.ok) {
      notify.actionFailed(result.error ?? "No se pudo guardar");
      setSaving(false);
      return;
    }

    applySettings(form);
    notify.success("Datos del negocio guardados");
    setSaving(false);
  }

  function updateField<K extends keyof BusinessSettings>(
    key: K,
    value: BusinessSettings[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  if (loading) {
    return (
      <p className="text-sm text-muted-foreground">
        Cargando datos del negocio…
      </p>
    );
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="business-name" className="text-sm font-medium">
          Nombre del negocio
        </label>
        <Input
          id="business-name"
          value={form.businessName}
          onChange={(e) => updateField("businessName", e.target.value)}
          placeholder="Ej. Minimarket Los Andes"
          required
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="business-tagline" className="text-sm font-medium">
          Subtítulo en ticket
        </label>
        <Input
          id="business-tagline"
          value={form.businessTagline}
          onChange={(e) => updateField("businessTagline", e.target.value)}
          placeholder="Ej. Minimarket, Kiosco"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="business-tax-id" className="text-sm font-medium">
          RUT
        </label>
        <Input
          id="business-tax-id"
          value={form.taxId}
          onChange={(e) => updateField("taxId", e.target.value)}
          placeholder="Ej. 12.345.678-9"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="business-address" className="text-sm font-medium">
          Dirección
        </label>
        <Input
          id="business-address"
          value={form.address}
          onChange={(e) => updateField("address", e.target.value)}
          placeholder="Calle, número, comuna"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="business-phone" className="text-sm font-medium">
          Teléfono
        </label>
        <Input
          id="business-phone"
          value={form.phone}
          onChange={(e) => updateField("phone", e.target.value)}
          placeholder="Ej. +56 9 1234 5678"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="business-footer" className="text-sm font-medium">
          Mensaje al pie del ticket
        </label>
        <Input
          id="business-footer"
          value={form.ticketFooter}
          onChange={(e) => updateField("ticketFooter", e.target.value)}
          placeholder="Gracias por su compra"
        />
      </div>

      <Button type="submit" disabled={saving}>
        {saving ? "Guardando…" : "Guardar datos del negocio"}
      </Button>
    </form>
  );
}
