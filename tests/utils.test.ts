import { describe, expect, it, vi } from "vitest";
import { reconcileCart } from "../src/utils/cartSync";
import { parseServerDate } from "../src/utils/dates";
import { getPageNumbers } from "../src/utils/pagination";
import { buildReceiptLines } from "../src/utils/receipt";
import { getSaleAmount, isConfirmedSale, normalizePaymentMethod } from "../src/utils/sales";
import { getShippingCost } from "../src/utils/shipping";

vi.mock("../src/utils/pdfGenerator", () => ({
  generateBoletaPDF: vi.fn(),
  generateFacturaPDF: vi.fn(),
}));

describe("envío", () => {
  it("no cobra el recojo en tienda", () => {
    expect(getShippingCost(50, "pickup")).toBe(0);
  });

  it("cobra a domicilio solo por debajo del mínimo", () => {
    expect(getShippingCost(199.99, "delivery")).toBe(10);
    expect(getShippingCost(200, "delivery")).toBe(0);
  });
});

describe("fechas del servidor", () => {
  it("interpreta como UTC una fecha sin zona y recorta los nanosegundos", () => {
    expect(parseServerDate("2026-11-30T04:14:07.236122273", true).toISOString()).toBe(
      "2026-11-30T04:14:07.236Z",
    );
  });

  it("respeta la zona cuando viene indicada", () => {
    expect(parseServerDate("2026-11-30T04:00:00-05:00", true).toISOString()).toBe(
      "2026-11-30T09:00:00.000Z",
    );
  });
});

describe("ventas", () => {
  it("solo cuenta las confirmadas", () => {
    expect(isConfirmedSale({ status: "CONFIRMADO" })).toBe(true);
    expect(isConfirmedSale({ status: "PENDIENTE" })).toBe(false);
    expect(isConfirmedSale({ status: "RECHAZADO" })).toBe(false);
  });

  it("agrupa en MercadoPago los métodos de la pasarela", () => {
    expect(normalizePaymentMethod("visa")).toBe("mercadopago");
    expect(normalizePaymentMethod("account_money")).toBe("mercadopago");
    expect(normalizePaymentMethod("card")).toBe("card");
    expect(normalizePaymentMethod("yape")).toBe("yape");
  });

  it("suma solo la categoría filtrada", () => {
    const sale = {
      total: 130,
      items: [
        { subtotal: 100, product: { id: 1 } },
        { subtotal: 30, product: { id: 2 } },
      ],
    } as never;
    const products = new Map([
      [1, { category: "Motor" }],
      [2, { category: "Frenos" }],
    ]);
    expect(getSaleAmount(sale, "all", products)).toBe(130);
    expect(getSaleAmount(sale, "Frenos", products)).toBe(30);
  });
});

describe("comprobante", () => {
  it("hace que las líneas sumen el total incluyendo el envío", () => {
    const lines = buildReceiptLines([{ name: "A", quantity: 1, unitPrice: 50, total: 50 }], 10);
    expect(lines.reduce((sum, line) => sum + line.total, 0)).toBe(60);
  });
});

describe("paginación", () => {
  it("resume las páginas lejanas con un salto", () => {
    expect(getPageNumbers(1, 27)).toEqual([1, 2, null, 27]);
    expect(getPageNumbers(10, 27)).toEqual([1, null, 9, 10, 11, null, 27]);
  });

  it("no usa un salto para ocultar una sola página", () => {
    expect(getPageNumbers(4, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getPageNumbers(1, 1)).toEqual([1]);
  });
});

describe("carrito", () => {
  const item = { id: 1, name: "Filtro", price: 20, stock: 10, quantity: 5 };

  it("actualiza precio y cantidad", () => {
    const result = reconcileCart([item], [{ id: 1, name: "Filtro", price: 25, stock: 3 }]);
    expect(result.items[0]).toMatchObject({ price: 25, quantity: 3 });
    expect(result.changes).toHaveLength(2);
  });

  it("quita productos agotados o eliminados", () => {
    expect(reconcileCart([item], [{ id: 1, name: "Filtro", price: 20, stock: 0 }]).items).toEqual([]);
    expect(reconcileCart([item], []).items).toEqual([]);
  });

  it("no informa cambios si todo sigue igual", () => {
    const result = reconcileCart([item], [{ id: 1, name: "Filtro", price: 20, stock: 10 }]);
    expect(result.changes).toEqual([]);
  });
});
