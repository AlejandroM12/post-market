"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardData } from "@/lib/dashboard/api";
import { formatDayShort } from "@/lib/dashboard/format";
import { formatCurrency } from "@/lib/format";
import { getCategoryVisual } from "@/lib/products/category-visual";

const PAYMENT_COLORS = [
  "hsl(var(--primary))",
  "hsl(217 91% 60%)",
  "hsl(38 92% 50%)",
  "hsl(262 83% 58%)",
];

type DashboardChartsProps = {
  data: DashboardData;
};

export function DashboardCharts({ data }: DashboardChartsProps) {
  const salesChart = data.last7Days.map((row) => ({
    label: formatDayShort(row.day),
    total: row.total,
    tickets: row.tickets,
  }));

  const categoryChart = data.topCategories.map((row) => ({
    name: row.category,
    value: row.totalRevenue,
    color: getCategoryVisual(row.category).fg,
  }));

  const paymentChart = data.paymentMethods.map((row) => ({
    name: row.label,
    value: row.total,
    count: row.count,
  }));

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Ventas · 7 días</CardTitle>
        </CardHeader>
        <CardContent className="h-52">
          {salesChart.length === 0 ? (
            <EmptyChart label="Sin ventas esta semana" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesChart}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis
                  tick={{ fontSize: 10 }}
                  width={48}
                  tickFormatter={(v) =>
                    v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${v}`
                  }
                />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value))}
                  labelFormatter={(label) => String(label)}
                />
                <Bar
                  dataKey="total"
                  name="Ventas"
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Categorías · semana</CardTitle>
        </CardHeader>
        <CardContent className="h-52">
          {categoryChart.length === 0 ? (
            <EmptyChart label="Sin datos de categorías" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChart} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  type="number"
                  tick={{ fontSize: 10 }}
                  tickFormatter={(v) =>
                    v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${v}`
                  }
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fontSize: 10 }}
                  width={72}
                />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Bar dataKey="value" name="Facturado" radius={[0, 4, 4, 0]}>
                  {categoryChart.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card className="md:col-span-2 xl:col-span-1">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Pagos · hoy</CardTitle>
        </CardHeader>
        <CardContent className="h-52">
          {paymentChart.length === 0 ? (
            <EmptyChart label="Sin ventas hoy" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentChart}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={68}
                  paddingAngle={2}
                >
                  {paymentChart.map((_, index) => (
                    <Cell
                      key={index}
                      fill={PAYMENT_COLORS[index % PAYMENT_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, _name, item) => {
                    const payload = item.payload as { count: number };
                    return [
                      `${formatCurrency(Number(value))} · ${payload.count} venta${payload.count === 1 ? "" : "s"}`,
                      item.name,
                    ];
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
      {label}
    </div>
  );
}
