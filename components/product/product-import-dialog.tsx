"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileUp,
  Info,
} from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";
import { notify } from "@/lib/notify";
import {
  downloadCsvTemplate,
  parseProductsCsv,
  type CsvImportMode,
  type CsvProductRow,
} from "@/lib/products/csv-import";
import { importProductRows, logProductImport } from "@/lib/products/import-products";
import { cn } from "@/lib/utils";

type ProductImportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImported: () => void;
};

const PREVIEW_LIMIT = 8;

const TABLE_HEAD =
  "h-12 px-5 text-base font-semibold whitespace-nowrap";
const TABLE_CELL = "px-5 py-4 text-base";

const IMPORT_MODES: {
  id: CsvImportMode;
  title: string;
  description: string;
  example: string;
}[] = [
  {
    id: "insert",
    title: "Solo agregar productos nuevos",
    description:
      "Los productos que ya están en el sistema no se tocan. Si el código ya existe, esa fila se omite.",
    example:
      "Ya tienes Coca Cola con código 779123. Si el archivo trae el mismo código, no cambia nada.",
  },
  {
    id: "upsert",
    title: "Actualizar los que ya existen",
    description:
      "Si el código ya está en el sistema, se actualiza el nombre, precio y stock. Los códigos nuevos se agregan igual.",
    example:
      "Ya tienes Coca Cola a $2.500. Si el archivo dice $2.800, queda el precio nuevo.",
  },
];

function StepBadge({ n, label }: { n: number; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">
        {n}
      </span>
      <span className="text-lg font-semibold">{label}</span>
    </div>
  );
}

function ExampleTable() {
  return (
    <div className="overflow-hidden rounded-xl border bg-muted/20">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className={TABLE_HEAD}>Código</TableHead>
            <TableHead className={TABLE_HEAD}>Nombre</TableHead>
            <TableHead className={cn(TABLE_HEAD, "text-right")}>Precio</TableHead>
            <TableHead className={cn(TABLE_HEAD, "text-right")}>Stock</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className={cn(TABLE_CELL, "font-mono")}>779123</TableCell>
            <TableCell className={TABLE_CELL}>Coca Cola</TableCell>
            <TableCell className={cn(TABLE_CELL, "text-right tabular-nums")}>
              2.500
            </TableCell>
            <TableCell className={cn(TABLE_CELL, "text-right tabular-nums")}>
              10
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className={cn(TABLE_CELL, "font-mono")}>21001</TableCell>
            <TableCell className={TABLE_CELL}>Tomate (por kilo)</TableCell>
            <TableCell className={cn(TABLE_CELL, "text-right tabular-nums")}>
              1.990
            </TableCell>
            <TableCell className={cn(TABLE_CELL, "text-right tabular-nums")}>
              50
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}

export function ProductImportDialog({
  open,
  onOpenChange,
  onImported,
}: ProductImportDialogProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<CsvProductRow[]>([]);
  const [parseErrors, setParseErrors] = useState<
    { line: number; message: string }[]
  >([]);
  const [mode, setMode] = useState<CsvImportMode>("insert");
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(
    null,
  );

  const readyCount = rows.length;
  const errorCount = parseErrors.length;
  const showConfirmStep = readyCount > 0;
  const progressPct =
    progress && progress.total > 0
      ? Math.round((progress.done / progress.total) * 100)
      : 0;

  function reset() {
    setFileName(null);
    setRows([]);
    setParseErrors([]);
    setMode("insert");
    setProgress(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function handleOpenChange(next: boolean) {
    if (!importing) {
      if (!next) reset();
      onOpenChange(next);
    }
  }

  async function handleFile(file: File) {
    const text = await file.text();
    const result = parseProductsCsv(text);
    setFileName(file.name);
    setRows(result.rows);
    setParseErrors(result.errors);
    setProgress(null);

    if (result.rows.length === 0 && result.errors.length > 0) {
      notify.warning(
        "Revisa el archivo",
        "No encontramos productos válidos para cargar.",
      );
    } else if (result.rows.length > 0 && result.errors.length > 0) {
      notify.info(
        "Archivo listo con avisos",
        `${result.rows.length} productos se pueden cargar. ${result.errors.length} filas tienen problemas.`,
      );
    }
  }

  async function handleImport() {
    if (rows.length === 0) {
      notify.warning(
        "Nada para cargar",
        "Elige un archivo con al menos un producto correcto.",
      );
      return;
    }

    setImporting(true);
    setProgress({ done: 0, total: rows.length });

    const result = await importProductRows(rows, mode, setProgress);

    setImporting(false);
    setProgress(null);

    if (!result.ok) {
      notify.error(
        "No se terminó de cargar todo",
        result.errorMessage ??
          `Se cargaron ${result.imported} de ${rows.length}. Puedes intentar de nuevo.`,
      );
      if (result.imported > 0) {
        await logProductImport(result.imported, mode);
        onImported();
      }
      return;
    }

    await logProductImport(result.imported, mode);

    notify.success(
      "Listo",
      `Se cargaron ${result.imported} producto${result.imported === 1 ? "" : "s"} al sistema.`,
    );
    onImported();
    handleOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        size="xl"
        showCloseButton={!importing}
        className="flex flex-col gap-0 overflow-hidden"
      >
        <DialogHeader className="shrink-0 space-y-3 border-b px-10 py-8">
          <DialogTitle className="text-2xl font-bold tracking-tight">
            Cargar lista de productos
          </DialogTitle>
          <DialogDescription className="text-lg leading-relaxed text-muted-foreground">
            Sube un archivo desde Excel para cargar muchos productos de una vez.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-10 py-8">
          <div className="grid gap-10 xl:grid-cols-2 xl:gap-12">
            <section className="space-y-5">
              <StepBadge n={1} label="Prepara tu archivo" />
              <p className="text-base leading-relaxed text-muted-foreground">
                La primera fila son los títulos. Cada fila debajo es un
                producto. Puedes descargar el ejemplo y editarlo en Excel.
              </p>
              <ExampleTable />
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="h-12 text-base"
                onClick={downloadCsvTemplate}
              >
                <Download className="size-5" />
                Descargar archivo de ejemplo
              </Button>
            </section>

            <section className="space-y-5">
              <StepBadge n={2} label="Sube tu archivo" />
              <label
                htmlFor="csv-file"
                className={cn(
                  "flex min-h-[320px] cursor-pointer flex-col items-center justify-center gap-5 rounded-2xl border-2 border-dashed px-10 py-12 text-center transition-colors",
                  "hover:border-primary/50 hover:bg-accent/30",
                  fileName && "border-primary/40 bg-primary/5",
                  importing && "pointer-events-none opacity-60",
                )}
              >
                <FileSpreadsheet
                  className={cn(
                    "size-16",
                    fileName ? "text-primary" : "text-muted-foreground",
                  )}
                />
                <div className="max-w-md space-y-2">
                  <p className="text-xl font-semibold">
                    {fileName ? fileName : "Toca aquí para elegir archivo"}
                  </p>
                  <p className="text-base text-muted-foreground">
                    Archivo .csv — en Excel: Guardar como → CSV
                  </p>
                </div>
                <span className="inline-flex h-11 items-center rounded-lg border bg-background px-6 text-base font-medium shadow-xs">
                  Buscar archivo
                </span>
              </label>
              <Input
                id="csv-file"
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                disabled={importing}
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFile(file);
                }}
              />
            </section>
          </div>

          {fileName ? (
            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              {readyCount > 0 ? (
                <div className="flex gap-4 rounded-2xl border border-primary/30 bg-primary/5 p-6 lg:col-span-2">
                  <CheckCircle2 className="size-8 shrink-0 text-primary" />
                  <div>
                    <p className="text-lg font-semibold text-foreground">
                      {readyCount} producto{readyCount === 1 ? "" : "s"} listo
                      {readyCount === 1 ? "" : "s"} para cargar
                    </p>
                    <p className="mt-1 text-base text-muted-foreground">
                      Revisa las opciones abajo y confirma con el botón verde.
                    </p>
                  </div>
                </div>
              ) : null}

              {errorCount > 0 ? (
                <div
                  className={cn(
                    "flex gap-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6",
                    readyCount === 0 && "lg:col-span-2",
                  )}
                >
                  <AlertTriangle className="size-8 shrink-0 text-amber-600" />
                  <div className="min-w-0 flex-1">
                    <p className="text-lg font-semibold text-amber-900 dark:text-amber-100">
                      {errorCount} fila{errorCount === 1 ? "" : "s"} con
                      problemas
                    </p>
                    <ul className="mt-3 max-h-40 space-y-2 overflow-y-auto text-base">
                      {parseErrors.slice(0, 8).map((err) => (
                        <li key={`${err.line}-${err.message}`}>
                          <span className="font-semibold">Fila {err.line}:</span>{" "}
                          {err.message}
                        </li>
                      ))}
                      {errorCount > 8 ? (
                        <li className="text-muted-foreground">
                          …y {errorCount - 8} más
                        </li>
                      ) : null}
                    </ul>
                  </div>
                </div>
              ) : null}

              {readyCount === 0 && errorCount === 0 ? (
                <div className="flex gap-4 rounded-2xl border border-destructive/30 bg-destructive/10 p-6 lg:col-span-2">
                  <AlertTriangle className="size-8 shrink-0 text-destructive" />
                  <p className="text-base leading-relaxed">
                    No hay productos válidos. Usa el formato del ejemplo o
                    descarga la plantilla.
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}

          {showConfirmStep ? (
            <div className="mt-12 space-y-6 border-t pt-10">
              <StepBadge n={3} label="Si el producto ya existe" />
              <p className="text-base text-muted-foreground">
                Se reconoce por el <strong className="text-foreground">código de barras</strong>.
                Elige una opción:
              </p>

              <div className="grid gap-5 lg:grid-cols-2">
                {IMPORT_MODES.map((option) => {
                  const selected = mode === option.id;
                  return (
                    <label
                      key={option.id}
                      className={cn(
                        "flex cursor-pointer gap-4 rounded-2xl border-2 p-6 transition-colors",
                        selected
                          ? "border-primary bg-primary/5 shadow-md"
                          : "border-border hover:bg-accent/40",
                        importing && "pointer-events-none opacity-60",
                      )}
                    >
                      <input
                        type="radio"
                        name="import-mode"
                        className="mt-1.5 size-5 shrink-0"
                        checked={selected}
                        onChange={() => setMode(option.id)}
                        disabled={importing}
                      />
                      <div className="min-w-0 space-y-2">
                        <p className="text-lg font-semibold leading-snug">
                          {option.title}
                        </p>
                        <p className="text-base leading-relaxed text-muted-foreground">
                          {option.description}
                        </p>
                        <p className="flex gap-2 text-sm leading-relaxed text-muted-foreground">
                          <Info className="mt-1 size-4 shrink-0" />
                          <span>{option.example}</span>
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="overflow-hidden rounded-2xl border">
                <p className="border-b bg-muted/40 px-6 py-4 text-base font-semibold">
                  Vista previa — {Math.min(PREVIEW_LIMIT, rows.length)} de{" "}
                  {rows.length} productos
                </p>
                <div className="max-h-[min(40vh,420px)] overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className={TABLE_HEAD}>Código</TableHead>
                        <TableHead className={TABLE_HEAD}>Nombre</TableHead>
                        <TableHead className={cn(TABLE_HEAD, "text-right")}>
                          Precio
                        </TableHead>
                        <TableHead className={cn(TABLE_HEAD, "text-right")}>
                          Stock
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rows.slice(0, PREVIEW_LIMIT).map((row, index) => (
                        <TableRow key={`${row.barcode}-${row.name}-${index}`}>
                          <TableCell className={cn(TABLE_CELL, "font-mono")}>
                            {row.barcode ?? "—"}
                          </TableCell>
                          <TableCell className={TABLE_CELL}>{row.name}</TableCell>
                          <TableCell
                            className={cn(TABLE_CELL, "text-right tabular-nums")}
                          >
                            {formatCurrency(row.price)}
                          </TableCell>
                          <TableCell
                            className={cn(TABLE_CELL, "text-right tabular-nums")}
                          >
                            {row.is_weight_based
                              ? `${row.stock} kg`
                              : row.stock}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          ) : null}

          {progress ? (
            <section className="mt-10 space-y-4 rounded-2xl border bg-muted/30 p-8">
              <p className="text-lg font-semibold">
                Cargando… {progress.done} de {progress.total}
              </p>
              <div className="h-4 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="text-base text-muted-foreground">
                No cierres esta ventana hasta que termine.
              </p>
            </section>
          ) : null}
        </div>

        <DialogFooter className="shrink-0 gap-4 border-t bg-muted/20 px-10 py-6 !flex-row !justify-end">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-12 min-w-[8rem] text-base"
            disabled={importing}
            onClick={() => handleOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            size="lg"
            className="h-12 min-w-[14rem] text-base"
            disabled={importing || readyCount === 0}
            onClick={() => void handleImport()}
          >
            <FileUp className="size-5" />
            {importing
              ? `Cargando ${progressPct}%`
              : readyCount > 0
                ? `Cargar ${readyCount} productos`
                : "Cargar productos"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
