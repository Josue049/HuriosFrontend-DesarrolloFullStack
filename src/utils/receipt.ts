import { generateBoletaPDF, generateFacturaPDF } from "./pdfGenerator";

export interface ReceiptLine {
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface ReceiptData {
  orderId: number | string;
  date: string;
  documentType?: string;
  fullName?: string;
  dni?: string;
  companyName?: string;
  ruc?: string;
  companyAddress?: string;
  items: ReceiptLine[];
  shippingCost: number;
  total: number;
  paymentMethod: string;
  deliveryMethod?: string;
}

/** Añade el envío como línea para que el detalle sume el total del comprobante. */
export function buildReceiptLines(items: ReceiptLine[], shippingCost: number): ReceiptLine[] {
  if (!(shippingCost > 0)) return items;
  return [
    ...items,
    { name: "Costo de envío", quantity: 1, unitPrice: shippingCost, total: shippingCost },
  ];
}

export async function downloadReceipt(data: ReceiptData): Promise<void> {
  const number = String(data.orderId).padStart(5, "0");
  const items = buildReceiptLines(data.items, data.shippingCost);
  const base = data.total / 1.18;
  const common = {
    date: data.date,
    items,
    subtotal: data.total,
    igv: data.total - base,
    total: data.total,
    paymentMethod: data.paymentMethod,
    deliveryMethod: data.deliveryMethod === "pickup" ? "Recojo en tienda" : "Entrega a domicilio",
  };

  if (data.documentType?.toLowerCase() === "dni") {
    await generateBoletaPDF({
      ...common,
      boletaNumber: `B001-${number}`,
      clientName: data.fullName || "---",
      clientDNI: data.dni || "---",
    });
  } else {
    await generateFacturaPDF({
      ...common,
      facturaNumber: `F001-${number}`,
      clientName: data.companyName || data.fullName || "---",
      clientRUC: data.ruc || "---",
      clientAddress: data.companyAddress || "---",
      anticipos: 0,
      descuentos: 0,
      valorVenta: base,
      isc: 0,
    });
  }
}
