export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatWeightKg(kg: number) {
  return new Intl.NumberFormat("es-CL", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  }).format(kg);
}

export function formatUnitPrice(product: {
  price: number;
  is_weight_based: boolean;
}) {
  return product.is_weight_based
    ? `${formatCurrency(product.price)}/kg`
    : `${formatCurrency(product.price)} c/u`;
}
