export const FREE_SHIPPING_MIN = 200;
export const SHIPPING_FEE = 10;

/** El recojo en tienda nunca cobra envío; a domicilio es gratis desde FREE_SHIPPING_MIN. */
export function getShippingCost(subtotal: number, deliveryMethod?: string): number {
  if (deliveryMethod === "pickup") return 0;
  return subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
}
