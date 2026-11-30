// src/api/reviews.ts
import { API_BASE_URL } from "../config/api";
import { getToken, handleUnauthorizedResponse } from "../utils/token";

const API_BASE = API_BASE_URL;

export interface ProductReview {
  id: string;
  productId: number;
  userId?: number;
  userEmail?: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ProductReviewsSummary {
  productId: number;
  averageRating: number;
  totalReviews: number;
  reviews: ProductReview[];
  savedReview?: ProductReview;
}

const CACHE_MS = 60_000;
const MAX_PARALLEL = 4;

const cache = new Map<number, { at: number; request: Promise<ProductReviewsSummary> }>();
const queue: (() => void)[] = [];
let active = 0;

// Se registra al cargar el módulo, antes que los componentes que vuelven a pedir los datos
window.addEventListener("hurios-realtime-event", (event) => {
  const detail = (event as CustomEvent).detail;
  if (detail?.type === "NEW_REVIEW") cache.delete(Number(detail.data?.productId));
});

async function withLimit<T>(task: () => Promise<T>): Promise<T> {
  if (active >= MAX_PARALLEL) {
    await new Promise<void>((resolve) => queue.push(resolve));
  } else {
    active++;
  }
  try {
    return await task();
  } finally {
    const next = queue.shift();
    if (next) next();
    else active--;
  }
}

/** Reutiliza las peticiones recientes y limita cuántas se hacen a la vez. */
export function getProductReviews(productId: number): Promise<ProductReviewsSummary> {
  const cached = cache.get(productId);
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.request;

  const request = withLimit(async () => {
    const res = await fetch(`${API_BASE}/products/${productId}/reviews`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as ProductReviewsSummary;
  }).catch((err) => {
    cache.delete(productId); // los fallos no se guardan
    console.warn("No se pudieron cargar las reseñas desde MongoDB:", err);
    return { productId, averageRating: 0, totalReviews: 0, reviews: [] };
  });

  cache.set(productId, { at: Date.now(), request });
  return request;
}

export async function submitProductReview(
  productId: number,
  rating: number,
  comment: string
): Promise<ProductReviewsSummary> {
  const token = getToken();
  if (!token) {
    throw new Error("Debes iniciar sesión para publicar una reseña");
  }

  const res = await fetch(`${API_BASE}/products/${productId}/reviews`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ rating, comment }),
  });

  if (res.status === 401 || res.status === 403) {
    handleUnauthorizedResponse();
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || body.message || "Error al enviar la reseña");
  }

  cache.delete(productId);
  return await res.json();
}
