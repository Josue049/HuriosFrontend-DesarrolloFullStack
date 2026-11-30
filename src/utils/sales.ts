import type { PaymentSale } from "../api/payments";

export type PaymentKey = "card" | "yape" | "mercadopago";

export function isConfirmedSale(sale: { status?: string }): boolean {
  return (sale.status || "").toUpperCase() === "CONFIRMADO";
}

/**
 * Los pagos directos se guardan como "card" o "yape". MercadoPago reemplaza el método
 * por el identificador de la pasarela (visa, master, account_money...).
 */
export function normalizePaymentMethod(method?: string): PaymentKey {
  const m = (method || "").toLowerCase();
  if (m === "card" || m === "tarjeta") return "card";
  if (m === "yape") return "yape";
  return "mercadopago";
}

export function formatPaymentLabel(key: PaymentKey): string {
  if (key === "yape") return "Yape";
  if (key === "mercadopago") return "MercadoPago";
  return "Tarjeta";
}

/** Importe de una venta; con filtro de categoría solo suma los productos de esa categoría. */
export function getSaleAmount(
  sale: PaymentSale,
  category: string,
  productById: Map<number, { category?: string }>,
): number {
  if (category === "all") return Number(sale.total) || 0;

  return (sale.items || []).reduce((sum, item) => {
    const product = item.product?.id ? productById.get(item.product.id) : undefined;
    if ((product?.category || "").toLowerCase() !== category.toLowerCase()) return sum;
    return sum + (Number(item.subtotal) || Number(item.unitPrice) * Number(item.quantity) || 0);
  }, 0);
}
