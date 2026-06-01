import { endOfDay, startOfDay } from "@/lib/history/filters";
import {
  fetchHistoryDailyStats,
  fetchPaymentMethodSummary,
  fetchTopSellingProducts,
} from "@/lib/history/api";
import {
  isPaymentMethod,
  paymentMethodLabel,
  type PaymentMethod,
} from "@/lib/payments/constants";
import { supabase } from "@/lib/supabase/client";

export type DashboardDayStats = {
  total: number;
  ticketCount: number;
  averageTicket: number;
};

export type DashboardRecentSale = {
  id: string;
  total: number;
  paymentMethod: PaymentMethod;
  createdAt: string;
  itemCount: number;
  topProductName: string | null;
  secondProductName: string | null;
};

export type DashboardCategoryStat = {
  category: string;
  totalRevenue: number;
  totalQuantity: number;
  saleCount: number;
};

export type DashboardData = {
  today: DashboardDayStats;
  yesterday: DashboardDayStats;
  changePercent: number | null;
  topProductName: string | null;
  topCategoryName: string | null;
  criticalStockCount: number;
  lowStockCount: number;
  last7Days: { day: string; total: number; tickets: number }[];
  paymentMethods: {
    method: PaymentMethod;
    label: string;
    total: number;
    count: number;
  }[];
  topCategories: DashboardCategoryStat[];
  recentSales: DashboardRecentSale[];
};

function dayRange(date: Date) {
  return {
    from: startOfDay(date).toISOString(),
    to: endOfDay(date).toISOString(),
    dateInput: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`,
  };
}

async function fetchDayStats(from: string, to: string): Promise<DashboardDayStats> {
  const { data, error } = await supabase
    .from("sales")
    .select("total")
    .gte("created_at", from)
    .lte("created_at", to);

  if (error) {
    return { total: 0, ticketCount: 0, averageTicket: 0 };
  }

  const rows = data ?? [];
  const total = rows.reduce((sum, row) => sum + Number(row.total), 0);
  const ticketCount = rows.length;

  return {
    total,
    ticketCount,
    averageTicket: ticketCount > 0 ? total / ticketCount : 0,
  };
}

async function fetchTopCategories(
  from: string,
  to: string,
  limit = 5,
): Promise<DashboardCategoryStat[]> {
  const { data, error } = await supabase.rpc("get_top_categories", {
    p_from: from,
    p_to: to,
    p_limit: limit,
  });

  if (error) {
    return [];
  }

  return ((data ?? []) as {
    category: string;
    total_revenue: number;
    total_quantity: number;
    sale_count: number;
  }[]).map((row) => ({
    category: row.category,
    totalRevenue: Number(row.total_revenue),
    totalQuantity: Number(row.total_quantity),
    saleCount: Number(row.sale_count),
  }));
}

export async function fetchRecentSales(limit = 5): Promise<DashboardRecentSale[]> {
  const { data, error } = await supabase.rpc("get_recent_sales", {
    p_limit: limit,
  });

  if (error) {
    return [];
  }

  return ((data ?? []) as {
    id: string;
    total: number;
    payment_method: string;
    created_at: string;
    item_count: number;
    top_product_name: string | null;
    second_product_name: string | null;
  }[]).map((row) => ({
    id: row.id,
    total: Number(row.total),
    paymentMethod: isPaymentMethod(row.payment_method)
      ? row.payment_method
      : "cash",
    createdAt: row.created_at,
    itemCount: Number(row.item_count ?? 0),
    topProductName: row.top_product_name ?? null,
    secondProductName: row.second_product_name ?? null,
  }));
}

export async function fetchDashboardData(
  lowStockThreshold: number,
  criticalStockThreshold: number,
): Promise<DashboardData> {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  const todayRange = dayRange(today);
  const yesterdayRange = dayRange(yesterday);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const [
    todayStats,
    yesterdayStats,
    topProducts,
    topCategoriesToday,
    dailyStats,
    paymentSummary,
    topCategoriesWeek,
    recentSales,
    productsResult,
  ] = await Promise.all([
    fetchDayStats(todayRange.from, todayRange.to),
    fetchDayStats(yesterdayRange.from, yesterdayRange.to),
    fetchTopSellingProducts(todayRange.dateInput, todayRange.dateInput, 1),
    fetchTopCategories(todayRange.from, todayRange.to, 1),
    fetchHistoryDailyStats(
      dayRange(sevenDaysAgo).dateInput,
      todayRange.dateInput,
    ),
    fetchPaymentMethodSummary(todayRange.dateInput, todayRange.dateInput),
    fetchTopCategories(
      startOfDay(sevenDaysAgo).toISOString(),
      todayRange.to,
      5,
    ),
    fetchRecentSales(5),
    supabase.from("products").select("stock"),
  ]);

  let changePercent: number | null = null;
  if (yesterdayStats.total > 0) {
    changePercent =
      ((todayStats.total - yesterdayStats.total) / yesterdayStats.total) * 100;
  } else if (todayStats.total > 0) {
    changePercent = 100;
  }

  const stocks = (productsResult.data ?? []).map((p) => Number(p.stock));
  const criticalStockCount = stocks.filter(
    (s) => s <= criticalStockThreshold,
  ).length;
  const lowStockCount = stocks.filter((s) => s <= lowStockThreshold).length;

  const paymentMethods = paymentSummary
    .filter((row) => row.saleCount > 0)
    .map((row) => ({
      method: row.paymentMethod,
      label: paymentMethodLabel(row.paymentMethod),
      total: row.totalAmount,
      count: row.saleCount,
    }));

  return {
    today: todayStats,
    yesterday: yesterdayStats,
    changePercent,
    topProductName: topProducts[0]?.productName ?? null,
    topCategoryName: topCategoriesToday[0]?.category ?? null,
    criticalStockCount,
    lowStockCount,
    last7Days: dailyStats.map((row) => ({
      day: row.day,
      total: row.salesTotal,
      tickets: row.salesCount,
    })),
    paymentMethods,
    topCategories: topCategoriesWeek,
    recentSales,
  };
}
