import type { CartItem } from "../context/CartContext";
import type { Product } from "../api/products";

/** Ajusta el carrito a los precios y el stock vigentes del catálogo. */
export function reconcileCart(items: CartItem[], products: Product[]) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const changes: string[] = [];
  const next: CartItem[] = [];

  for (const item of items) {
    const current = byId.get(item.id);
    const stock = current?.stock ?? undefined;

    if (!current || (stock !== undefined && stock <= 0)) {
      changes.push(`"${item.name}" ya no está disponible.`);
      continue;
    }

    const quantity = stock === undefined ? item.quantity : Math.min(item.quantity, stock);
    if (quantity !== item.quantity) {
      changes.push(`"${current.name}": solo quedan ${quantity} unidades.`);
    }
    if (Number(current.price) !== Number(item.price)) {
      changes.push(`"${current.name}" ahora cuesta S/ ${Number(current.price).toFixed(2)}.`);
    }

    next.push({
      ...item,
      name: current.name,
      price: current.price,
      stock: current.stock,
      imageUrl: current.imageUrl || item.imageUrl,
      quantity,
    });
  }

  return { items: next, changes };
}
