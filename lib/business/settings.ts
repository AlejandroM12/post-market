import { getCurrentTenantId } from "@/lib/auth/tenant";
import { DEFAULT_BUSINESS_SETTINGS } from "@/lib/business/constants";
import type {
  BusinessSettings,
  BusinessTicketInfo,
} from "@/lib/business/types";
import { supabase } from "@/lib/supabase/client";

type TenantSettingsRow = {
  business_name: string;
  business_tagline: string | null;
  tax_id: string | null;
  address: string | null;
  phone: string | null;
  ticket_footer: string;
};

function mapRow(row: TenantSettingsRow): BusinessSettings {
  return {
    businessName: row.business_name,
    businessTagline: row.business_tagline ?? "",
    taxId: row.tax_id ?? "",
    address: row.address ?? "",
    phone: row.phone ?? "",
    ticketFooter: row.ticket_footer,
  };
}

export function toBusinessTicketInfo(
  settings: BusinessSettings,
): BusinessTicketInfo {
  return {
    name: settings.businessName.trim() || DEFAULT_BUSINESS_SETTINGS.businessName,
    tagline: settings.businessTagline.trim() || undefined,
    taxId: settings.taxId.trim() || undefined,
    address: settings.address.trim() || undefined,
    phone: settings.phone.trim() || undefined,
    footer:
      settings.ticketFooter.trim() || DEFAULT_BUSINESS_SETTINGS.ticketFooter,
  };
}

export async function fetchBusinessSettings(): Promise<BusinessSettings> {
  const tenantId = await getCurrentTenantId();
  if (!tenantId) return DEFAULT_BUSINESS_SETTINGS;

  const { data, error } = await supabase
    .from("tenant_settings")
    .select(
      "business_name, business_tagline, tax_id, address, phone, ticket_footer",
    )
    .eq("tenant_id", tenantId)
    .maybeSingle();

  if (error || !data) {
    return DEFAULT_BUSINESS_SETTINGS;
  }

  return mapRow(data as TenantSettingsRow);
}

export async function saveBusinessSettings(
  settings: BusinessSettings,
): Promise<{ ok: boolean; error?: string }> {
  const tenantId = await getCurrentTenantId();
  if (!tenantId) {
    return { ok: false, error: "Sesión expirada" };
  }

  const name = settings.businessName.trim();
  if (!name) {
    return { ok: false, error: "El nombre del negocio es obligatorio" };
  }

  const payload = {
    tenant_id: tenantId,
    business_name: name,
    business_tagline: settings.businessTagline.trim() || null,
    tax_id: settings.taxId.trim() || null,
    address: settings.address.trim() || null,
    phone: settings.phone.trim() || null,
    ticket_footer:
      settings.ticketFooter.trim() || DEFAULT_BUSINESS_SETTINGS.ticketFooter,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from("tenant_settings").upsert(payload, {
    onConflict: "tenant_id",
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true };
}
