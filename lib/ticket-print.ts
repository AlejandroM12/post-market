import type { BusinessTicketInfo } from "@/lib/business/types";
import { formatCurrency, formatWeightKg } from "@/lib/format";
import {
  formatTicketDate,
  paymentMethodLabel,
  shortSaleId,
  type SaleTicketData,
} from "@/lib/ticket";

const TICKET_PRINT_CSS = `
  @page { size: 80mm auto; margin: 4mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 12px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 11px;
    line-height: 1.35;
    color: #000;
    background: #fff;
  }
  .header, .meta, .footer { border-bottom: 1px dashed #000; padding-bottom: 12px; margin-bottom: 12px; }
  .footer { border-bottom: none; border-top: 1px dashed #000; padding-top: 12px; margin-top: 12px; text-align: center; }
  .header { text-align: center; }
  .store-name { font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; }
  .muted { color: #525252; font-size: 10px; }
  .meta-row { display: flex; justify-content: space-between; gap: 8px; font-size: 10px; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; font-size: 10px; border-bottom: 1px solid #000; padding-bottom: 4px; }
  th.num, td.num { text-align: right; }
  td { vertical-align: top; padding: 4px 0; }
  .item-name { max-width: 42mm; word-break: break-word; }
  .total-row { display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; border-top: 1px dashed #000; padding-top: 12px; }
`;

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function buildTicketPrintHtml(
  data: SaleTicketData,
  business: BusinessTicketInfo,
) {
  const rows = data.items
    .map((item) => {
      const qty = item.isWeightBased
        ? `${formatWeightKg(item.quantity)} kg`
        : String(item.quantity);
      const unit = item.isWeightBased
        ? `${formatCurrency(item.unitPrice)}/kg`
        : `${formatCurrency(item.unitPrice)} c/u`;

      return `
        <tr>
          <td>
            <div class="item-name">${escapeHtml(item.name)}</div>
            <div class="muted">${escapeHtml(unit)}</div>
          </td>
          <td class="num">${escapeHtml(qty)}</td>
          <td class="num">${escapeHtml(formatCurrency(item.subtotal))}</td>
        </tr>
      `;
    })
    .join("");

  const headerLines = [
    business.tagline
      ? `<div class="muted">${escapeHtml(business.tagline)}</div>`
      : "",
    business.taxId
      ? `<div class="muted">RUT: ${escapeHtml(business.taxId)}</div>`
      : "",
    business.address
      ? `<div class="muted">${escapeHtml(business.address)}</div>`
      : "",
    business.phone
      ? `<div class="muted">Tel: ${escapeHtml(business.phone)}</div>`
      : "",
  ].join("");

  return `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <title>Ticket ${escapeHtml(shortSaleId(data.saleId))}</title>
    <style>${TICKET_PRINT_CSS}</style>
  </head>
  <body>
    <div class="header">
      <div class="store-name">${escapeHtml(business.name)}</div>
      ${headerLines}
    </div>
    <div class="meta">
      <div class="meta-row"><span>Ticket N°</span><strong>${escapeHtml(shortSaleId(data.saleId))}</strong></div>
      <div class="meta-row"><span>Fecha</span><span>${escapeHtml(formatTicketDate(data.issuedAt))}</span></div>
      <div class="meta-row"><span>Pago</span><span>${escapeHtml(paymentMethodLabel(data.paymentMethod))}</span></div>
    </div>
    <table>
      <thead>
        <tr>
          <th>Producto</th>
          <th class="num">Cant</th>
          <th class="num">Total</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="total-row">
      <span>TOTAL</span>
      <span>${escapeHtml(formatCurrency(data.total))}</span>
    </div>
    <div class="footer">
      <div>${escapeHtml(business.footer)}</div>
      <div class="muted" style="margin-top:4px">Conserve este comprobante</div>
    </div>
  </body>
</html>`;
}

export function printSaleTicket(
  data: SaleTicketData,
  business: BusinessTicketInfo,
) {
  if (typeof window === "undefined") return;

  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.style.opacity = "0";
  iframe.style.pointerEvents = "none";

  document.body.appendChild(iframe);

  const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
  if (!doc) {
    iframe.remove();
    return;
  }

  doc.open();
  doc.write(buildTicketPrintHtml(data, business));
  doc.close();

  const printWindow = iframe.contentWindow;
  if (!printWindow) {
    iframe.remove();
    return;
  }

  const cleanup = () => {
    window.setTimeout(() => iframe.remove(), 500);
  };

  const triggerPrint = () => {
    printWindow.focus();
    printWindow.addEventListener("afterprint", cleanup, { once: true });
    printWindow.print();
  };

  if (doc.readyState === "complete") {
    window.setTimeout(triggerPrint, 50);
  } else {
    iframe.onload = () => window.setTimeout(triggerPrint, 50);
  }
}
