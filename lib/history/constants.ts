export type HistoryKind = "sale" | "movement" | "import" | "edit";

export type HistoryEntry = {
  id: string;
  kind: HistoryKind;
  at: string;
  title: string;
  detail: string;
  amountLabel?: string;
  changeLabel?: string;
  referenceId?: string;
};

export const HISTORY_KIND_FILTERS = [
  { id: "all" as const, label: "Todos" },
  { id: "sale" as const, label: "Ventas" },
  { id: "movement" as const, label: "Movimientos" },
  { id: "import" as const, label: "Cargas" },
  { id: "edit" as const, label: "Ediciones" },
] as const;

export type HistoryKindFilter = (typeof HISTORY_KIND_FILTERS)[number]["id"];

export const HISTORY_KIND_LABELS: Record<HistoryKind, string> = {
  sale: "Venta",
  movement: "Movimiento",
  import: "Carga",
  edit: "Edición",
};

export const HISTORY_PAGE_SIZE = 25;

export const HISTORY_TOP_PRODUCTS_LIMIT = 10;
