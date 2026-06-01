"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { HistoryDailyStat } from "@/lib/history/api";
import { formatCurrency } from "@/lib/format";

type HistoryChartsProps = {
  stats: HistoryDailyStat[];
  loading: boolean;
};

function formatDayLabel(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    month: "short",
  }).format(new Date(y, m - 1, d));
}

function formatCurrencyShort(value: number) {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${Math.round(value / 1_000)}k`;
  return formatCurrency(value);
}

export function HistoryCharts({ stats, loading }: HistoryChartsProps) {
  const chartData = stats.map((row) => ({
    day: formatDayLabel(row.day),
    ventas: row.salesTotal,
    movimientos: row.movementsCount,
    cargas: row.importsCount,
    ediciones: row.editsCount,
    tickets: row.salesCount,
  }));

  const totals = stats.reduce(
    (acc, row) => ({
      salesTotal: acc.salesTotal + row.salesTotal,
      salesCount: acc.salesCount + row.salesCount,
      movements: acc.movements + row.movementsCount,
      imports: acc.imports + row.importsCount,
      edits: acc.edits + row.editsCount,
    }),
    {
      salesTotal: 0,
      salesCount: 0,
      movements: 0,
      imports: 0,
      edits: 0,
    },
  );

  if (loading) {
    return (
      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <Card className="lg:col-span-2">
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            Cargando gráficos…
          </CardContent>
        </Card>
      </div>
    );
  }

  if (chartData.length === 0) {
    return null;
  }

  return (
    <div className="mb-6 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <SummaryCard label="Ventas ($)" value={formatCurrency(totals.salesTotal)} />
        <SummaryCard label="Tickets" value={String(totals.salesCount)} />
        <SummaryCard label="Movimientos" value={String(totals.movements)} />
        <SummaryCard label="Cargas" value={String(totals.imports)} />
        <SummaryCard label="Ediciones" value={String(totals.edits)} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ventas por día</CardTitle>
            <CardDescription>Total facturado en el período</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11 }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickFormatter={formatCurrencyShort}
                  width={56}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value))}
                  labelFormatter={(label) => `Día ${label}`}
                />
                <Line
                  type="monotone"
                  dataKey="ventas"
                  name="Ventas"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={chartData.length <= 14}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Actividad por día</CardTitle>
            <CardDescription>Eventos registrados en el historial</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11 }}
                  interval="preserveStartEnd"
                />
                <YAxis tick={{ fontSize: 11 }} width={32} allowDecimals={false} />
                <Tooltip labelFormatter={(label) => `Día ${label}`} />
                <Legend />
                <Bar
                  dataKey="tickets"
                  name="Ventas"
                  stackId="a"
                  fill="hsl(142 76% 36%)"
                />
                <Bar
                  dataKey="movimientos"
                  name="Movimientos"
                  stackId="a"
                  fill="hsl(217 91% 60%)"
                />
                <Bar
                  dataKey="cargas"
                  name="Cargas"
                  stackId="a"
                  fill="hsl(38 92% 50%)"
                />
                <Bar
                  dataKey="ediciones"
                  name="Ediciones"
                  stackId="a"
                  fill="hsl(262 83% 58%)"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-xl tabular-nums">{value}</CardTitle>
      </CardHeader>
    </Card>
  );
}
