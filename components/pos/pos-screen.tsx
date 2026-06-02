"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  Banknote,
  Barcode,
  CreditCard,
  Minus,
  Plus,
  QrCode,
  ScanLine,
  Search,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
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
import { useBusinessSettings } from "@/components/business/business-settings-provider";
import { PosHeader } from "@/components/pos/pos-header";
import { WeightQuantityDialog } from "@/components/pos/weight-quantity-dialog";
import {
  CategoryVisual,
  WeightBadge,
} from "@/components/product/category-visual";
import { CategoryFilter } from "@/components/product/category-filter";
import {
  formatCurrency,
  formatUnitPrice,
  formatWeightKg,
} from "@/lib/format";
import { notify } from "@/lib/notify";
import { playPosAddBeep } from "@/lib/pos/feedback";
import { findProductByPlu } from "@/lib/pos/product-match";
import { PRODUCT_COLUMNS } from "@/lib/products/constants";
import { productMatchesCategory } from "@/lib/products/categories";
import { getCategoryVisual } from "@/lib/products/category-visual";
import type { DbProduct } from "@/lib/products/types";
import {
  isValidWeightKg,
  roundWeightKg,
  WEIGHT_STEP_KG,
} from "@/lib/products/weight";
import { parseScaleBarcode } from "@/lib/scale-barcode";
import {
  PAYMENT_METHODS,
  type PaymentMethod,
} from "@/lib/payments/constants";
import { buildTicketFromCart } from "@/lib/ticket";
import type { CartItem } from "@/lib/types";
import { supabase } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type Product = DbProduct;

const PAYMENT_ICONS: Record<PaymentMethod, LucideIcon> = {
  cash: Banknote,
  card: CreditCard,
  qr: QrCode,
  transfer: ArrowLeftRight,
};

const HIGHLIGHT_MS = 450;

function ProductSkeleton() {
  return (
    <div className="min-h-[4.5rem] animate-pulse rounded-lg bg-muted/80" />
  );
}

export function PosScreen() {
  const scannerRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [barcode, setBarcode] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [flashProductId, setFlashProductId] = useState<string | null>(null);
  const [flashCartId, setFlashCartId] = useState<string | null>(null);
  const [cartBump, setCartBump] = useState(0);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [paying, setPaying] = useState(false);
  const { ticketInfo } = useBusinessSettings();
  const [weightDialogProduct, setWeightDialogProduct] =
    useState<Product | null>(null);
  const [weightDialogOpen, setWeightDialogOpen] = useState(false);

  const focusScanner = useCallback(() => {
    requestAnimationFrame(() => scannerRef.current?.focus());
  }, []);

  const feedbackAdd = useCallback((productId: string) => {
    setFlashProductId(productId);
    setFlashCartId(productId);
    setCartBump((n) => n + 1);
    playPosAddBeep();
    window.setTimeout(() => {
      setFlashProductId(null);
      setFlashCartId(null);
    }, HIGHLIGHT_MS);
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "F1") {
        e.preventDefault();
        focusScanner();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusScanner]);

  useEffect(() => {
    let cancelled = false;
    async function loadProducts() {
      setLoadingProducts(true);
      const { data, error } = await supabase
        .from("products")
        .select(PRODUCT_COLUMNS)
        .order("created_at", { ascending: false });

      if (cancelled) return;

      if (error) {
        notify.actionFailed(error.message);
        setProducts([]);
      } else {
        setProducts((data ?? []) as Product[]);
      }
      setLoadingProducts(false);
      focusScanner();
    }

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, [focusScanner]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (!productMatchesCategory(p, categoryFilter)) return false;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.barcode ?? "").toLowerCase().includes(q) ||
        (p.category ?? "").toLowerCase().includes(q);
      return matchesSearch && p.stock > 0;
    });
  }, [search, categoryFilter, products]);

  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  const cartLineCount = cart.length;
  const cartUnitCount = cart.reduce(
    (sum, item) =>
      item.product.is_weight_based ? sum + 1 : sum + item.quantity,
    0,
  );

  function openWeightDialog(product: Product) {
    setWeightDialogProduct(product);
    setWeightDialogOpen(true);
  }

  function handleProductPick(product: Product) {
    if (product.is_weight_based) {
      openWeightDialog(product);
      return;
    }
    addUnitToCart(product);
  }

  function addUnitToCart(product: Product) {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          notify.noStock();
          return prev;
        }
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + 1 }
            : i,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    feedbackAdd(product.id);
    notify.productAdded(product.name);
  }

  function addWeightToCart(product: Product, weightKg: number) {
    const quantity = roundWeightKg(weightKg);
    if (!isValidWeightKg(quantity)) return;

    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      const nextQty = existing
        ? roundWeightKg(existing.quantity + quantity)
        : quantity;

      if (nextQty > Number(product.stock)) {
        notify.noStock();
        return prev;
      }

      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: nextQty } : i,
        );
      }
      return [...prev, { product, quantity }];
    });

    feedbackAdd(product.id);
    notify.weightAdded(product.name, formatWeightKg(quantity));
  }

  function updateQuantity(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId) return item;
          const step = item.product.is_weight_based ? WEIGHT_STEP_KG : 1;
          const next = roundWeightKg(
            item.product.is_weight_based
              ? item.quantity + delta * step
              : item.quantity + delta,
          );
          if (item.product.is_weight_based && next > Number(item.product.stock)) {
            notify.noStock();
            return item;
          }
          if (!item.product.is_weight_based && next > item.product.stock) {
            notify.noStock();
            return item;
          }
          return { ...item, quantity: next };
        })
        .filter((item) =>
          item.product.is_weight_based
            ? item.quantity >= 0.001
            : item.quantity > 0,
        ),
    );
  }

  function removeFromCart(productId: string) {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  }

  function clearCart() {
    setCart([]);
    notify.cartCleared();
    focusScanner();
  }

  const resolveWeightProductByPlu = useCallback(
    async (plu: string): Promise<Product | null> => {
      const cached = findProductByPlu(products, plu);
      if (cached) return cached;

      const { data, error } = await supabase
        .from("products")
        .select(PRODUCT_COLUMNS)
        .eq("is_weight_based", true);

      if (error) {
        notify.actionFailed(error.message);
        return null;
      }

      const list = (data ?? []) as Product[];
      const match = findProductByPlu(list, plu);
      if (match) {
        setProducts((prev) =>
          prev.some((p) => p.id === match.id) ? prev : [match, ...prev],
        );
      }
      return match ?? null;
    },
    [products],
  );

  const processBarcode = useCallback(
    async (rawCode: string) => {
      const code = rawCode.trim();
      if (!code || scanning) return;

      setScanning(true);

      const scale = parseScaleBarcode(code);
      if (scale) {
        const product = await resolveWeightProductByPlu(scale.plu);
        if (!product) {
          notify.productNotFound();
          setBarcode("");
          setScanning(false);
          focusScanner();
          return;
        }
        addWeightToCart(product, scale.weightKg);
        setBarcode("");
        setScanning(false);
        focusScanner();
        return;
      }

      const cached = products.find((p) => p.barcode === code);

      if (cached) {
        if (cached.is_weight_based) {
          openWeightDialog(cached);
        } else {
          addUnitToCart(cached);
        }
        setBarcode("");
        setScanning(false);
        focusScanner();
        return;
      }

      const { data, error } = await supabase
        .from("products")
        .select(PRODUCT_COLUMNS)
        .eq("barcode", code)
        .maybeSingle();

      if (error) {
        notify.actionFailed(error.message);
        setScanning(false);
        focusScanner();
        return;
      }

      if (!data) {
        notify.productNotFound();
        setScanning(false);
        focusScanner();
        return;
      }

      const product = data as Product;
      setProducts((prev) =>
        prev.some((p) => p.id === product.id) ? prev : [product, ...prev],
      );

      if (product.is_weight_based) {
        openWeightDialog(product);
      } else {
        addUnitToCart(product);
      }

      setBarcode("");
      setScanning(false);
      focusScanner();
    },
    [products, scanning, focusScanner, resolveWeightProductByPlu],
  );

  function handleScannerKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    void processBarcode(barcode);
  }

  function openCheckout() {
    if (cart.length === 0) {
      notify.emptyCart();
      focusScanner();
      return;
    }
    setCheckoutOpen(true);
  }

  async function confirmCheckout() {
    if (cart.length === 0) return;
    setPaying(true);

    const items = cart.map((i) => ({
      product_id: i.product.id,
      quantity: i.quantity,
    }));

    const { data: saleId, error } = await supabase.rpc("create_sale", {
      payment_method: paymentMethod,
      items,
    });

    if (error) {
      notify.actionFailed(error.message);
      setPaying(false);
      return;
    }

    const ticket = buildTicketFromCart(
      String(saleId),
      cart,
      paymentMethod,
    );

    notify.saleCompleted(formatCurrency(subtotal), {
      data: ticket,
      business: ticketInfo,
    });
    setCart([]);
    setCheckoutOpen(false);
    setPaying(false);

    const { data: refreshed, error: refreshError } = await supabase
      .from("products")
      .select(PRODUCT_COLUMNS)
      .order("created_at", { ascending: false });

    if (refreshError) notify.actionFailed(refreshError.message);
    else setProducts((refreshed ?? []) as Product[]);

    focusScanner();
  }

  return (
    <>
      <PosHeader />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* Scanner */}
        <section className="shrink-0 border-b bg-muted/30 px-3 py-3 sm:px-4">
          <div className="relative">
            <Barcode
              className="pointer-events-none absolute top-1/2 left-5 size-7 -translate-y-1/2 text-primary"
              strokeWidth={1.75}
            />
            <Input
              id="scanner-input"
              ref={scannerRef}
              autoFocus
              className={cn(
                "h-[4.5rem] rounded-xl border-2 border-border bg-background pr-36 pl-14 text-xl font-semibold tracking-wide",
                "shadow-sm transition-all duration-200",
                "focus-visible:border-primary focus-visible:shadow-[0_0_36px_-8px] focus-visible:shadow-primary/40 focus-visible:ring-4 focus-visible:ring-primary/12",
              )}
              placeholder="Escaneá o escribí un código…"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              onKeyDown={handleScannerKeyDown}
              disabled={scanning}
              inputMode="numeric"
              autoComplete="off"
            />
            <div className="pointer-events-none absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-1.5">
              <kbd className="hidden rounded-md border border-border bg-muted px-2 py-1 font-mono text-[10px] font-medium text-muted-foreground sm:inline-block">
                F1
              </kbd>
              <kbd className="rounded-md border border-border bg-muted px-2 py-1 font-mono text-[10px] font-medium text-muted-foreground">
                Enter
              </kbd>
            </div>
          </div>
        </section>

        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Catálogo */}
          <section className="flex min-w-0 flex-1 flex-col">
            <div className="flex shrink-0 flex-col gap-2.5 border-b px-3 py-2.5 sm:px-4">
              <div className="relative">
                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className="h-10 border-transparent bg-muted/50 pl-9 text-sm focus-visible:bg-background"
                  placeholder="Buscar producto…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              {!loadingProducts ? (
                <CategoryFilter
                  products={products}
                  value={categoryFilter}
                  onChange={setCategoryFilter}
                  size="large"
                />
              ) : null}
            </div>

            <div className="pos-scroll grid flex-1 auto-rows-min grid-cols-2 gap-2 overflow-y-auto p-2 sm:grid-cols-3 sm:gap-2.5 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-6">
              {loadingProducts ? (
                Array.from({ length: 24 }).map((_, i) => (
                  <ProductSkeleton key={i} />
                ))
              ) : filteredProducts.length === 0 ? (
                <p className="col-span-full py-16 text-center text-sm text-muted-foreground">
                  Sin productos
                </p>
              ) : (
                filteredProducts.map((product) => {
                  const visual = getCategoryVisual(product.category);
                  return (
                  <button
                    key={product.id}
                    type="button"
                    aria-label={`${product.name}, ${formatUnitPrice(product)}`}
                    onClick={() => handleProductPick(product)}
                    className={cn(
                      "flex min-h-[4.5rem] items-start gap-2.5 overflow-hidden rounded-lg border border-border/70 bg-card p-2.5 text-left transition-all duration-150",
                      "hover:border-border hover:bg-accent/80 hover:shadow-sm active:scale-[0.98]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                      flashProductId === product.id &&
                        "animate-[pos-flash_0.4s_ease-out] border-primary/50 bg-primary/10 ring-2 ring-primary/40",
                    )}
                    style={{ borderLeftWidth: 3, borderLeftColor: visual.fg }}
                  >
                    <CategoryVisual
                      category={product.category}
                      variant="thumb"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      {product.category ? (
                        <span className="truncate text-xs font-medium tracking-wide text-muted-foreground uppercase">
                          {product.category}
                        </span>
                      ) : null}
                      <span className="line-clamp-2 text-sm font-semibold leading-snug text-foreground">
                        {product.name}
                      </span>
                      <div className="mt-auto flex min-w-0 items-center gap-1 overflow-hidden">
                        <span className="min-w-0 truncate text-sm font-bold tabular-nums text-foreground">
                          {product.is_weight_based
                            ? formatCurrency(product.price)
                            : formatUnitPrice(product)}
                        </span>
                        {product.is_weight_based ? (
                          <WeightBadge compact />
                        ) : null}
                      </div>
                    </div>
                  </button>
                );})
              )}
            </div>
          </section>

          {/* Carrito */}
          <aside className="flex w-full max-w-[22rem] shrink-0 flex-col border-l border-sidebar-border bg-sidebar text-sidebar-foreground 2xl:max-w-sm">
            <div className="flex items-center justify-between border-b border-sidebar-border px-3 py-2">
              <div className="flex items-center gap-2">
                <ShoppingCart className="size-4 text-primary" />
                <span className="text-sm font-semibold">Carrito</span>
                {cartLineCount > 0 ? (
                  <span
                    key={cartBump}
                    className="animate-[cart-bump_0.35s_ease-out] rounded-full bg-primary/20 px-2 py-0.5 text-xs font-bold tabular-nums text-primary"
                  >
                    {cartLineCount}
                  </span>
                ) : null}
              </div>
              {cart.length > 0 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearCart}
                  className="h-8 text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              ) : null}
            </div>

            <ul className="pos-scroll flex-1 space-y-1 overflow-y-auto p-2">
              {cart.length === 0 ? (
                <li className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
                  <div className="flex size-16 items-center justify-center rounded-2xl bg-sidebar-accent">
                    <ScanLine
                      className="size-8 text-primary/70"
                      strokeWidth={1.75}
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-sidebar-foreground/90">
                      Escaneá productos para comenzar
                    </p>
                    <p className="text-xs text-sidebar-foreground/50">
                      <kbd className="rounded border border-sidebar-border bg-sidebar-accent px-1.5 py-0.5 font-mono text-[10px]">
                        Enter
                      </kbd>{" "}
                      confirma el código
                    </p>
                  </div>
                </li>
              ) : (
                cart.map((item) => (
                  <li
                    key={item.product.id}
                    className={cn(
                      "group rounded-lg border border-transparent bg-sidebar-accent/60 px-3 py-2.5 transition-all duration-150",
                      "hover:border-sidebar-border hover:bg-sidebar-accent hover:shadow-sm",
                      flashCartId === item.product.id &&
                        "animate-[pos-flash_0.4s_ease-out] border-primary/40 bg-primary/10 ring-1 ring-primary/35",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1">
                          <p className="truncate text-sm font-semibold">
                            {item.product.name}
                          </p>
                          {item.product.is_weight_based ? (
                            <WeightBadge />
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-xs text-sidebar-foreground/55">
                          {formatUnitPrice(item.product)}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => removeFromCart(item.product.id)}
                        className="size-8 opacity-0 transition-opacity group-hover:opacity-100 text-sidebar-foreground/60 hover:bg-destructive/15 hover:text-destructive"
                        aria-label="Quitar"
                      >
                        <X className="size-3.5" />
                      </Button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          onClick={() => updateQuantity(item.product.id, -1)}
                          className="size-9 border-sidebar-border bg-sidebar-accent text-sidebar-foreground hover:bg-sidebar-accent/80"
                          aria-label="Menos"
                        >
                          <Minus className="size-3.5" />
                        </Button>
                        <span className="min-w-14 text-center text-sm font-bold tabular-nums">
                          {item.product.is_weight_based
                            ? `${formatWeightKg(item.quantity)} kg`
                            : item.quantity}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          onClick={() => updateQuantity(item.product.id, 1)}
                          disabled={
                            item.product.is_weight_based
                              ? item.quantity >= Number(item.product.stock)
                              : item.quantity >= item.product.stock
                          }
                          className="size-9 border-sidebar-border bg-sidebar-accent text-sidebar-foreground hover:bg-sidebar-accent/80"
                          aria-label="Más"
                        >
                          <Plus className="size-3.5" />
                        </Button>
                      </div>
                      <span className="text-sm font-bold tabular-nums">
                        {formatCurrency(item.product.price * item.quantity)}
                      </span>
                    </div>
                  </li>
                ))
              )}
            </ul>

            <div className="shrink-0 border-t border-sidebar-border bg-sidebar-accent/50 p-3">
              <dl className="mb-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-sidebar-foreground/55">
                  <dt>Items</dt>
                  <dd className="tabular-nums text-sidebar-foreground/90">{cartUnitCount}</dd>
                </div>
                <div className="flex justify-between text-sidebar-foreground/55">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums text-sidebar-foreground/90">
                    {formatCurrency(subtotal)}
                  </dd>
                </div>
              </dl>

              <div className="mb-3 flex items-end justify-between gap-2 border-t border-sidebar-border pt-3">
                <span className="text-xs font-semibold tracking-widest text-sidebar-foreground/55 uppercase">
                  Total
                </span>
                <span className="text-3xl font-bold tabular-nums tracking-tight text-sidebar-foreground">
                  {formatCurrency(subtotal)}
                </span>
              </div>

              <Button
                type="button"
                className={cn(
                  "h-14 w-full rounded-xl text-lg font-bold uppercase tracking-wide",
                  "bg-primary text-primary-foreground shadow-lg shadow-primary/30",
                  "transition-all duration-150 hover:bg-primary/90 hover:shadow-primary/40 active:scale-[0.98]",
                  "disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none",
                )}
                disabled={cart.length === 0}
                onClick={openCheckout}
              >
                Cobrar
              </Button>
            </div>
          </aside>
        </div>
      </div>

      <Dialog
        open={checkoutOpen}
        onOpenChange={(open) => {
          setCheckoutOpen(open);
          if (!open) focusScanner();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar pago</DialogTitle>
            <DialogDescription>
              {formatCurrency(subtotal)} — elige método.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-2">
            {PAYMENT_METHODS.map((method) => {
              const Icon = PAYMENT_ICONS[method.id];
              const selected = paymentMethod === method.id;
              return (
                <Button
                  key={method.id}
                  type="button"
                  variant={selected ? "default" : "outline"}
                  className="h-auto flex-col gap-1.5 py-3.5"
                  onClick={() => setPaymentMethod(method.id)}
                >
                  <Icon className="size-5" strokeWidth={2} />
                  {method.label}
                </Button>
              );
            })}
          </div>

          <DialogFooter>
            <Button
              type="button"
              size="lg"
              className="h-12 w-full bg-primary text-base font-bold text-primary-foreground hover:bg-primary/90"
              onClick={() => void confirmCheckout()}
              disabled={paying}
            >
              {paying ? "Registrando…" : `Confirmar ${formatCurrency(subtotal)}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <WeightQuantityDialog
        product={weightDialogProduct}
        open={weightDialogOpen}
        onOpenChange={(open) => {
          setWeightDialogOpen(open);
          if (!open) {
            setWeightDialogProduct(null);
            focusScanner();
          }
        }}
        onConfirm={(product, weightKg) => addWeightToCart(product, weightKg)}
      />
    </>
  );
}
