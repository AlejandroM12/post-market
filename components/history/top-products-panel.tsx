"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { TopSellingProduct } from "@/lib/history/api";
import { formatCurrency, formatWeightKg } from "@/lib/format";

type TopProductsPanelProps = {
  products: TopSellingProduct[];
  loading: boolean;
};

function truncateName(name: string, max = 22) {
  return name.length > max ? `${name.slice(0, max - 1)}…` : name;
}

function formatQuantity(product: TopSellingProduct) {
  return product.isWeightBased
    ? `${formatWeightKg(product.totalQuantity)} kg`
    : `${Math.round(product.totalQuantity)} u.`;
}

export function TopProductsPanel({ products, loading }: TopProductsPanelProps) {
  const chartData = products.map((product) => ({
    name: truncateName(product.productName),
    fullName: product.productName,
    cantidad: product.totalQuantity,
    facturado: product.totalRevenue,
  }));

  if (loading) {
    return (
      <Card className="mt-8">
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          Cargando productos más vendidos…
        </CardContent>
      </Card>
    );
  }

  if (products.length === 0) {
    return (
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Productos más vendidos</CardTitle>
          <CardDescription>
            Ranking según cantidad vendida en el período seleccionado
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="py-6 text-center text-sm text-muted-foreground">
            No hay ventas con productos en este rango de fechas
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle>Productos más vendidos</CardTitle>
        <CardDescription>
          Top {products.length} por cantidad vendida en el período seleccionado
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ left: 8, right: 16, top: 8, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                type="number"
                tick={{ fontSize: 11 }}
                allowDecimals={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 11 }}
                width={120}
              />
              <Tooltip
                formatter={(value, _name, item) => {
                  const payload = item.payload as {
                    fullName: string;
                    cantidad: number;
                  };
                  const product = products.find(
                    (p) => p.productName === payload.fullName,
                  );
                  if (!product) return value;
                  return formatQuantity(product);
                }}
                labelFormatter={(_label, payload) => {
                  const row = payload?.[0]?.payload as { fullName?: string };
                  return row?.fullName ?? "";
                }}
              />
              <Bar
                dataKey="cantidad"
                name="Cantidad"
                fill="hsl(142 76% 36%)"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">#</TableHead>
              <TableHead>Producto</TableHead>
              <TableHead className="text-right">Cantidad</TableHead>
              <TableHead className="text-right">Facturado</TableHead>
              <TableHead className="text-right">Tickets</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product, index) => (
              <TableRow key={product.productId}>
                <TableCell className="text-muted-foreground tabular-nums">
                  {index + 1}
                </TableCell>
                <TableCell className="font-medium">{product.productName}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatQuantity(product)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatCurrency(product.totalRevenue)}
                </TableCell>
                <TableCell className="text-right tabular-nums text-muted-foreground">
                  {product.saleCount}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
