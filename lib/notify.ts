import { toast } from "sonner";

import type { BusinessTicketInfo } from "@/lib/business/types";
import { printSaleTicket } from "@/lib/ticket-print";
import type { SaleTicketData } from "@/lib/ticket";

function friendlyMessage(raw: string) {
  const msg = raw.trim();
  if (!msg) return "Intenta nuevamente en unos segundos.";

  if (msg.includes("insufficient_stock")) {
    return "No hay stock suficiente para completar la venta.";
  }
  if (msg.includes("product_not_found")) {
    return "Uno de los productos ya no está disponible.";
  }
  if (msg.includes("zero_change")) {
    return "La cantidad del ajuste debe ser mayor a cero.";
  }
  if (msg.includes("reason_required")) {
    return "Selecciona un motivo para el ajuste.";
  }
  if (msg.includes("forbidden_role")) {
    return "No tienes permiso para esta acción. Contacta al supervisor.";
  }
  if (msg.includes("missing_tenant_profile")) {
    return "Tu usuario no tiene perfil configurado. Contacta al administrador.";
  }
  if (msg.includes("Invalid login credentials")) {
    return "Correo o contraseña incorrectos.";
  }
  if (msg.includes("invalid_payment_method")) {
    return "Método de pago no válido.";
  }

  return msg;
}

export const notify = {
  success(title: string, description?: string) {
    toast.success(title, { description, duration: 3500 });
  },

  error(title: string, description?: string) {
    toast.error(title, {
      description: description ? friendlyMessage(description) : undefined,
      duration: 5000,
    });
  },

  warning(title: string, description?: string) {
    toast.warning(title, { description, duration: 4000 });
  },

  info(title: string, description?: string) {
    toast.info(title, { description, duration: 3500 });
  },

  actionFailed(description?: string) {
    this.error("No se pudo completar la acción", description);
  },

  productAdded(name: string) {
    toast.success("Producto agregado", {
      description: name,
      duration: 2200,
    });
  },

  productNotFound() {
    this.warning("Código no encontrado", "Verifica el producto en el catálogo.");
  },

  saleCompleted(
    totalLabel: string,
    printTicket?: { data: SaleTicketData; business: BusinessTicketInfo },
  ) {
    const runPrint = () => {
      if (printTicket) {
        printSaleTicket(printTicket.data, printTicket.business);
      }
    };

    toast.success("Venta registrada", {
      description: `Total cobrado: ${totalLabel}`,
      duration: 8000,
      action: printTicket
        ? {
            label: "Imprimir ticket",
            onClick: runPrint,
          }
        : undefined,
    });

    if (printTicket) {
      window.setTimeout(runPrint, 0);
    }
  },

  cartCleared() {
    this.info("Venta reiniciada", "El carrito quedó vacío.");
  },

  noStock() {
    this.warning("Stock insuficiente", "No puedes agregar más unidades.");
  },

  weightAdded(name: string, kgLabel: string) {
    toast.success("Producto agregado", {
      description: `${name} — ${kgLabel} kg`,
      duration: 2200,
    });
  },

  stockAdjusted(productName: string, changeLabel: string) {
    toast.success("Stock actualizado", {
      description: `${productName}: ${changeLabel}`,
      duration: 3500,
    });
  },

  emptyCart() {
    this.warning("Carrito vacío", "Agrega al menos un producto para cobrar.");
  },
};
