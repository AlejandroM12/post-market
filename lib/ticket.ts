import {
  type PaymentMethod,
  paymentMethodLabel,
} from "@/lib/payments/constants";

export type TicketPaymentMethod = PaymentMethod;

export type TicketLine = {
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  isWeightBased: boolean;
};

export type SaleTicketData = {
  saleId: string;
  issuedAt: Date;
  paymentMethod: TicketPaymentMethod;
  items: TicketLine[];
  total: number;
};

export { paymentMethodLabel };

export function formatTicketDate(date: Date) {
  return new Intl.DateTimeFormat("es-CL", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

export function shortSaleId(saleId: string) {
  return saleId.replace(/-/g, "").slice(0, 8).toUpperCase();
}

export function buildTicketFromSaleDetail(detail: {
  id: string;
  total: number;
  paymentMethod: TicketPaymentMethod;
  createdAt: string;
  items: TicketLine[];
}): SaleTicketData {
  return {
    saleId: detail.id,
    issuedAt: new Date(detail.createdAt),
    paymentMethod: detail.paymentMethod,
    items: detail.items,
    total: detail.total,
  };
}

export function buildTicketFromCart(
  saleId: string,
  cart: {
    product: { name: string; price: number; is_weight_based: boolean };
    quantity: number;
  }[],
  paymentMethod: TicketPaymentMethod,
): SaleTicketData {
  const items = cart.map((line) => ({
    name: line.product.name,
    quantity: line.quantity,
    unitPrice: line.product.price,
    subtotal: line.product.price * line.quantity,
    isWeightBased: line.product.is_weight_based,
  }));

  const total = items.reduce((sum, i) => sum + i.subtotal, 0);

  return {
    saleId,
    issuedAt: new Date(),
    paymentMethod,
    items,
    total,
  };
}
