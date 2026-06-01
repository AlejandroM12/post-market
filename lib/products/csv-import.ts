import { normalizeCategory } from "./categories";

export const CSV_TEMPLATE = `barcode,name,price,stock,category
779123,Coca Cola,2500,10,Bebidas
21001,Tomate kg,1990,50,Verdulería`;

export const CSV_IMPORT_BATCH_SIZE = 200;

export type CsvProductRow = {
  barcode: string | null;
  name: string;
  price: number;
  stock: number;
  is_weight_based: boolean;
  category: string | null;
};

export type CsvRowError = {
  line: number;
  message: string;
};

export type CsvParseResult = {
  rows: CsvProductRow[];
  errors: CsvRowError[];
};

export type CsvImportMode = "insert" | "upsert";

const HEADER_ALIASES: Record<string, keyof CsvProductRow | "skip"> = {
  barcode: "barcode",
  codigo: "barcode",
  codigo_barras: "barcode",
  ean: "barcode",
  plu: "barcode",
  name: "name",
  nombre: "name",
  producto: "name",
  price: "price",
  precio: "price",
  stock: "stock",
  inventario: "stock",
  cantidad: "stock",
  is_weight_based: "is_weight_based",
  por_peso: "is_weight_based",
  peso: "is_weight_based",
  weight: "is_weight_based",
  category: "category",
  categoria: "category",
  rubro: "category",
};

function normalizeHeader(cell: string) {
  return cell
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, "_");
}

function detectDelimiter(headerLine: string) {
  const commas = (headerLine.match(/,/g) ?? []).length;
  const semicolons = (headerLine.match(/;/g) ?? []).length;
  return semicolons > commas ? ";" : ",";
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (inQuotes) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === delimiter) {
      cells.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  cells.push(current.trim());
  return cells;
}

function parseNumber(value: string, field: string): number | null {
  const normalized = value.trim().replace(/\s/g, "").replace(",", ".");
  if (!normalized) return null;
  const num = Number(normalized);
  if (!Number.isFinite(num)) return null;
  if (field === "price" && num < 0) return null;
  if (field === "stock" && num < 0) return null;
  return num;
}

function parseBoolean(value: string) {
  const v = value.trim().toLowerCase();
  return v === "1" || v === "true" || v === "si" || v === "sí" || v === "yes";
}

export function parseProductsCsv(text: string): CsvParseResult {
  const errors: CsvRowError[] = [];
  const rows: CsvProductRow[] = [];

  const raw = text.replace(/^\uFEFF/, "").trim();
  if (!raw) {
    return { rows: [], errors: [{ line: 1, message: "El archivo está vacío" }] };
  }

  const lines = raw.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length < 2) {
    return {
      rows: [],
      errors: [
        {
          line: 1,
          message:
            "El archivo debe tener una fila de títulos y al menos un producto debajo",
        },
      ],
    };
  }

  const delimiter = detectDelimiter(lines[0]!);
  const headerCells = parseCsvLine(lines[0]!, delimiter);
  const columnMap: Partial<Record<keyof CsvProductRow, number>> = {};

  headerCells.forEach((cell, index) => {
    const key = HEADER_ALIASES[normalizeHeader(cell)];
    if (key && key !== "skip") columnMap[key] = index;
  });

  const requiredLabels: { field: keyof CsvProductRow; label: string }[] = [
    { field: "name", label: "nombre del producto" },
    { field: "price", label: "precio" },
    { field: "stock", label: "stock" },
  ];
  for (const { field, label } of requiredLabels) {
    if (columnMap[field] === undefined) {
      errors.push({
        line: 1,
        message: `Falta la columna del ${label} en la primera fila`,
      });
    }
  }

  if (errors.length > 0) return { rows: [], errors };

  const seenBarcodes = new Set<string>();

  for (let i = 1; i < lines.length; i++) {
    const lineNumber = i + 1;
    const cells = parseCsvLine(lines[i]!, delimiter);

    const get = (field: keyof CsvProductRow) => {
      const idx = columnMap[field];
      return idx === undefined ? "" : (cells[idx] ?? "");
    };

    const name = get("name").trim();
    if (!name) {
      errors.push({ line: lineNumber, message: "Falta el nombre del producto" });
      continue;
    }

    const priceRaw = get("price");
    const stockRaw = get("stock");
    const price = parseNumber(priceRaw, "price");
    const stock = parseNumber(stockRaw, "stock");

    if (price === null) {
      errors.push({
        line: lineNumber,
        message: "El precio debe ser un número (ejemplo: 2500)",
      });
      continue;
    }
    if (stock === null) {
      errors.push({
        line: lineNumber,
        message: "El stock debe ser un número (ejemplo: 10)",
      });
      continue;
    }

    const barcodeRaw = get("barcode").trim();
    const barcode = barcodeRaw || null;

    if (barcode) {
      if (seenBarcodes.has(barcode)) {
        errors.push({
          line: lineNumber,
          message: `El código ${barcode} está repetido en el archivo`,
        });
        continue;
      }
      seenBarcodes.add(barcode);
    }

    const weightCell = columnMap.is_weight_based !== undefined
      ? get("is_weight_based")
      : "";
    const is_weight_based = weightCell ? parseBoolean(weightCell) : false;
    const categoryRaw =
      columnMap.category !== undefined ? get("category") : "";
    const category = categoryRaw ? normalizeCategory(categoryRaw) : null;

    rows.push({ barcode, name, price, stock, is_weight_based, category });
  }

  return { rows, errors };
}

export function downloadCsvTemplate() {
  const blob = new Blob([CSV_TEMPLATE], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "productos-ejemplo.csv";
  anchor.click();
  URL.revokeObjectURL(url);
}
