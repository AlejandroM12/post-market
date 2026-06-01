import {
  HISTORY_TOP_PRODUCTS_LIMIT,
  type HistoryEntry,
  type HistoryKind,
  type HistoryKindFilter,
} from "@/lib/history/constants";
import {
  isPaymentMethod,
  type PaymentMethod,
} from "@/lib/payments/constants";
import {
  endOfDay,
  parseDateInput,
  startOfDay,
} from "@/lib/history/filters";
import { formatCurrency, formatWeightKg } from "@/lib/format";
import { supabase } from "@/lib/supabase/client";

export type HistoryFeedRow = {
  entry_key: string;
  kind: HistoryKind;
  occurred_at: string;
  title: string;
  detail: string;
  amount: number | null;
  quantity_change: number | null;
  reference_id: string | null;
  is_weight_based: boolean;
  total_count: number;
};

export type HistoryDailyStat = {
  day: string;
  salesCount: number;
  salesTotal: number;
  movementsCount: number;
  importsCount: number;
  editsCount: number;
};

export type HistoryFeedResult = {
  entries: HistoryEntry[];
  totalCount: number;
};

export type PaymentMethodSummary = {
  paymentMethod: PaymentMethod;
  label: string;
  saleCount: number;
  totalAmount: number;
};

export type TopSellingProduct = {
  productId: string;
  productName: string;
  isWeightBased: boolean;
  totalQuantity: number;
  totalRevenue: number;
  saleCount: number;
};

function toIsoRange(fromInput: string, toInput: string) {
  const from = fromInput ? startOfDay(parseDateInput(fromInput)!) : null;
  const to = toInput ? endOfDay(parseDateInput(toInput)!) : null;
  return {
    from: from?.toISOString() ?? null,
    to: to?.toISOString() ?? null,
  };
}

function mapFeedRow(row: HistoryFeedRow): HistoryEntry {
  let amountLabel: string | undefined;
  let changeLabel: string | undefined;

  if (row.amount != null) {
    amountLabel = formatCurrency(Number(row.amount));
  } else if (row.quantity_change != null) {
    const change = Number(row.quantity_change);
    const abs = Math.abs(change);
    changeLabel = row.is_weight_based
      ? `${change > 0 ? "+" : "-"}${formatWeightKg(abs)} kg`
      : `${change > 0 ? "+" : ""}${change}`;
  }

  return {
    id: row.entry_key,
    kind: row.kind,
    at: row.occurred_at,
    title: row.title,
    detail: row.detail,
    amountLabel,
    changeLabel,
    referenceId: row.reference_id ?? undefined,
  };
}

export async function fetchHistoryFeed(params: {
  kind: HistoryKindFilter;
  fromDate: string;
  toDate: string;
  page: number;
  pageSize: number;
  paymentMethod?: PaymentMethod | null;
}): Promise<HistoryFeedResult> {
  const { from, to } = toIsoRange(params.fromDate, params.toDate);
  const offset = params.page * params.pageSize;

  const { data, error } = await supabase.rpc("get_history_feed", {
    p_kind: params.kind,
    p_from: from,
    p_to: to,
    p_limit: params.pageSize,
    p_offset: offset,
    p_payment_method: params.paymentMethod ?? null,
  });

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as HistoryFeedRow[];
  const totalCount = rows[0]?.total_count ?? 0;

  return {
    entries: rows.map(mapFeedRow),
    totalCount: Number(totalCount),
  };
}

export async function fetchHistoryDailyStats(
  fromDate: string,
  toDate: string,
): Promise<HistoryDailyStat[]> {
  const { from, to } = toIsoRange(fromDate, toDate);
  if (!from || !to) return [];

  const { data, error } = await supabase.rpc("get_history_daily_stats", {
    p_from: from,
    p_to: to,
  });

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as {
    day: string;
    sales_count: number;
    sales_total: number;
    movements_count: number;
    imports_count: number;
    edits_count: number;
  }[]).map((row) => ({
    day: row.day,
    salesCount: Number(row.sales_count),
    salesTotal: Number(row.sales_total),
    movementsCount: Number(row.movements_count),
    importsCount: Number(row.imports_count),
    editsCount: Number(row.edits_count),
  }));
}

export async function fetchPaymentMethodSummary(
  fromDate: string,
  toDate: string,
): Promise<PaymentMethodSummary[]> {
  const { from, to } = toIsoRange(fromDate, toDate);
  if (!from || !to) return [];

  const { data, error } = await supabase.rpc("get_payment_method_summary", {
    p_from: from,
    p_to: to,
  });

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as {
    payment_method: string;
    label: string;
    sale_count: number;
    total_amount: number;
  }[];

  return rows
    .filter((row): row is typeof row & { payment_method: PaymentMethod } =>
      isPaymentMethod(row.payment_method),
    )
    .map((row) => ({
      paymentMethod: row.payment_method,
      label: row.label,
      saleCount: Number(row.sale_count),
      totalAmount: Number(row.total_amount),
    }));
}

export async function fetchTopSellingProducts(
  fromDate: string,
  toDate: string,
  limit = HISTORY_TOP_PRODUCTS_LIMIT,
): Promise<TopSellingProduct[]> {
  const { from, to } = toIsoRange(fromDate, toDate);
  if (!from || !to) return [];

  const { data, error } = await supabase.rpc("get_top_selling_products", {
    p_from: from,
    p_to: to,
    p_limit: limit,
  });

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as {
    product_id: string;
    product_name: string;
    is_weight_based: boolean;
    total_quantity: number;
    total_revenue: number;
    sale_count: number;
  }[]).map((row) => ({
    productId: row.product_id,
    productName: row.product_name,
    isWeightBased: row.is_weight_based,
    totalQuantity: Number(row.total_quantity),
    totalRevenue: Number(row.total_revenue),
    saleCount: Number(row.sale_count),
  }));
}

export type SaleDetail = {
  id: string;
  total: number;
  paymentMethod: PaymentMethod;
  createdAt: string;
  items: {
    name: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    isWeightBased: boolean;
  }[];
};

export async function fetchSaleDetail(saleId: string): Promise<SaleDetail> {
  const { data, error } = await supabase
    .from("sales")
    .select(
      `
      id,
      total,
      payment_method,
      created_at,
      sale_items (
        quantity,
        price,
        subtotal,
        products ( name, is_weight_based )
      )
    `,
    )
    .eq("id", saleId)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  const items = (data.sale_items ?? []).map((row) => {
    const rel = row.products as
      | { name: string; is_weight_based: boolean }
      | { name: string; is_weight_based: boolean }[]
      | null;
    const product = Array.isArray(rel) ? (rel[0] ?? null) : rel;

    return {
      name: product?.name ?? "Producto",
      quantity: Number(row.quantity),
      unitPrice: Number(row.price),
      subtotal: Number(row.subtotal),
      isWeightBased: product?.is_weight_based ?? false,
    };
  });

  return {
    id: data.id,
    total: Number(data.total),
    paymentMethod: isPaymentMethod(data.payment_method)
      ? data.payment_method
      : "cash",
    createdAt: data.created_at,
    items,
  };
}
