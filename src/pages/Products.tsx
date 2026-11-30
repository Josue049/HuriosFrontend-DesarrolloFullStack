import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getAllProducts } from "../api/products";
import { getProductReviews } from "../api/reviews";
import { CATEGORIES } from "../constants/categories";
import ShopCard, { type Product } from "../components/product/ShopCard";
import CategoryIcon from "../components/product/CategoryIcon";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { getErrorMessage } from "../utils/errors";
import { getPageNumbers } from "../utils/pagination";

type SortOption = "name" | "price-asc" | "price-desc" | "rating-desc";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "name", label: "Nombre (A-Z)" },
  { value: "rating-desc", label: "Mejor valorados" },
  { value: "price-asc", label: "Precio: menor a mayor" },
  { value: "price-desc", label: "Precio: mayor a menor" },
];

const PAGE_SIZE = 12;

const sameCategory = (a: string | undefined, b: string) => (a || "").toLowerCase() === b.toLowerCase();

export default function Products() {
  // Los filtros viven en la URL: funcionan el botón "atrás", recargar y compartir el enlace
  const [searchParams, setSearchParams] = useSearchParams();
  const highlightParam = searchParams.get("highlight");
  const highlightedProductId = highlightParam ? Number(highlightParam) : null;
  const query = searchParams.get("q") || "";
  const category = CATEGORIES.find((c) => sameCategory(searchParams.get("category") || undefined, c)) || "";
  const sortBy = SORT_OPTIONS.find((o) => o.value === searchParams.get("sort"))?.value ?? "name";
  const minRating = Number(searchParams.get("rating")) || 0;
  const maxPrice = Number(searchParams.get("max")) || null; // null = sin límite
  const pageParam = Number(searchParams.get("page")) || 0;

  const [products, setProducts] = useState<Product[]>([]);
  const [ratingsMap, setRatingsMap] = useState<Record<number, { avg: number; total: number }>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  /** Cambia filtros en la URL. Salvo que se indique, vuelve a la primera página. */
  const updateParams = useCallback(
    (changes: Record<string, string | number | null>, replace = false) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.delete("page");
          next.delete("highlight");
          for (const [key, value] of Object.entries(changes)) {
            if (value === null || value === "" || value === 0) next.delete(key);
            else next.set(key, String(value));
          }
          return next;
        },
        { replace },
      );
    },
    [setSearchParams],
  );

  // Texto que se está escribiendo; pasa a la URL tras una pausa
  const [draft, setDraft] = useState<string | null>(null);
  if (draft !== null && draft === query) setDraft(null);
  const searchText = draft ?? query;

  useEffect(() => {
    if (draft === null) return;
    const timer = window.setTimeout(() => updateParams({ q: draft }, true), 300);
    return () => window.clearTimeout(timer);
  }, [draft, updateParams]);

  const handleRatingLoaded = useCallback((productId: number, avg: number, total: number) => {
    setRatingsMap((prev) => {
      const existing = prev[productId];
      if (existing && existing.avg === avg && existing.total === total) return prev;
      return { ...prev, [productId]: { avg, total } };
    });
  }, []);

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setProducts(await getAllProducts());
        setError(null);
      } catch (err: unknown) {
        setError(getErrorMessage(err, "Error al cargar productos"));
      } finally {
        setLoading(false);
      }
    };

    fetchCatalog();

    window.addEventListener("hurios-realtime-event", fetchCatalog);
    return () => window.removeEventListener("hurios-realtime-event", fetchCatalog);
  }, []);

  // El filtro y el orden por valoración necesitan las notas de todo el catálogo,
  // no solo las de las tarjetas visibles
  const needsRatings = minRating > 0 || sortBy === "rating-desc";
  const ratingsPending = needsRatings && products.some((p) => !ratingsMap[p.id]);

  useEffect(() => {
    if (!needsRatings) return;
    for (const p of products) {
      getProductReviews(p.id).then((summary) =>
        handleRatingLoaded(p.id, summary.averageRating || 0, summary.totalReviews || 0)
      );
    }
  }, [needsRatings, products, handleRatingLoaded]);

  const priceCeiling = Math.ceil(Math.max(0, ...products.map((p) => p.price)) / 50) * 50;

  // Todo menos la categoría: sirve para contar cuántos productos hay en cada una
  const matching = useMemo(() => {
    const text = searchText.trim().toLowerCase();
    return products.filter(
      (p) =>
        (!text || p.name.toLowerCase().includes(text) || p.description?.toLowerCase().includes(text)) &&
        (minRating === 0 || (ratingsMap[p.id]?.avg || 0) >= minRating) &&
        (maxPrice === null || p.price <= maxPrice),
    );
  }, [products, searchText, minRating, maxPrice, ratingsMap]);

  const filtered = useMemo(() => {
    const list = category ? matching.filter((p) => sameCategory(p.category, category)) : [...matching];
    return list.sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "rating-desc") {
        const difference = (ratingsMap[b.id]?.avg || 0) - (ratingsMap[a.id]?.avg || 0);
        return difference || (ratingsMap[b.id]?.total || 0) - (ratingsMap[a.id]?.total || 0);
      }
      return a.name.localeCompare(b.name);
    });
  }, [matching, category, sortBy, ratingsMap]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  // Al llegar desde una notificación se abre la página que contiene el producto
  const highlightIndex = filtered.findIndex((p) => p.id === highlightedProductId);
  const highlightPage = highlightIndex >= 0 ? Math.floor(highlightIndex / PAGE_SIZE) + 1 : 1;
  const page = Math.min(Math.max(pageParam || highlightPage, 1), totalPages);
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const goToPage = (next: number) => {
    updateParams({ page: next });
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resetFilters = () => {
    setDraft(null);
    setSearchParams({});
  };

  const activeFilters = [
    category && { label: category, clear: () => updateParams({ category: null }) },
    query && { label: `"${query}"`, clear: () => { setDraft(null); updateParams({ q: null }); } },
    minRating > 0 && { label: `${minRating}★ o más`, clear: () => updateParams({ rating: null }) },
    maxPrice !== null && { label: `Hasta S/ ${maxPrice}`, clear: () => updateParams({ max: null }) },
  ].filter((f): f is { label: string; clear: () => void } => Boolean(f));

  const categoryOptions = [
    { name: "", label: "Todos", count: matching.length },
    ...CATEGORIES.map((name) => ({
      name,
      label: name,
      count: matching.filter((p) => sameCategory(p.category, name)).length,
    })),
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-grow">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <nav aria-label="Ruta de navegación" className="text-sm text-gray-600 mb-2">
            <Link to="/" className="hover:underline">Inicio</Link>
            <span aria-hidden> / </span>
            {category ? (
              <>
                <Link to="/products" className="hover:underline">Productos</Link>
                <span aria-hidden> / </span>
                <span className="text-gray-900">{category}</span>
              </>
            ) : (
              <span className="text-gray-900">Productos</span>
            )}
          </nav>

          <h1 className="section-title mb-5">{category || "Todos los productos"}</h1>

          {/* Categorías en móvil: fila deslizable */}
          <ul className="lg:hidden flex gap-2 overflow-x-auto no-scrollbar pb-3 -mx-4 px-4">
            {categoryOptions.map((option) => (
              <li key={option.label} className="shrink-0">
                <button
                  type="button"
                  onClick={() => updateParams({ category: option.name })}
                  aria-pressed={category === option.name}
                  className="category-chip"
                >
                  <CategoryIcon name={option.label} className="w-4 h-4" />
                  {option.label}
                </button>
              </li>
            ))}
          </ul>

          <div className="lg:grid lg:grid-cols-[15rem_1fr] lg:gap-6">
            <aside className="lg:sticky lg:top-24 lg:self-start lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
              <nav aria-label="Categorías" className="hidden lg:block filter-panel mb-4">
                <h2>Categorías</h2>
                <ul>
                  {categoryOptions.map((option) => (
                    <li key={option.label}>
                      <button
                        type="button"
                        onClick={() => updateParams({ category: option.name })}
                        aria-pressed={category === option.name}
                        className="category-item"
                      >
                        <CategoryIcon name={option.label} />
                        <span className="flex-1 text-left">{option.label}</span>
                        {!loading && <span className="category-count">{option.count}</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="lg:hidden mb-3">
                <button
                  type="button"
                  onClick={() => setShowFilters((v) => !v)}
                  aria-expanded={showFilters}
                  className="btn-outline w-full py-2 text-sm"
                >
                  {showFilters ? "Ocultar filtros" : "Precio y valoración"}
                </button>
              </div>

              <div className={`filter-panel mb-4 space-y-4 ${showFilters ? "" : "hidden lg:block"}`}>
                <div>
                  <label htmlFor="filter-price" className="block text-sm font-medium mb-2">
                    Precio máximo: {maxPrice === null ? "sin límite" : `S/ ${maxPrice}`}
                  </label>
                  <input
                    id="filter-price"
                    type="range"
                    min="0"
                    max={priceCeiling}
                    step="50"
                    value={maxPrice ?? priceCeiling}
                    onChange={(e) => {
                      const value = Number(e.target.value);
                      updateParams({ max: value >= priceCeiling ? null : value }, true);
                    }}
                    className="w-full accent-[var(--accent)]"
                  />
                </div>
                <div>
                  <label htmlFor="filter-rating" className="block text-sm font-medium mb-2">Valoración</label>
                  <select
                    id="filter-rating"
                    value={minRating}
                    onChange={(e) => updateParams({ rating: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  >
                    <option value={0}>Todas</option>
                    <option value={3}>3 estrellas o más</option>
                    <option value={4}>4 estrellas o más</option>
                    <option value={5}>5 estrellas</option>
                  </select>
                </div>
              </div>
            </aside>

            <div ref={resultsRef} className="scroll-mt-24 min-w-0">
              <div className="flex flex-col sm:flex-row gap-3 mb-3">
                <input
                  type="search"
                  value={searchText}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Buscar por nombre o descripción..."
                  aria-label="Buscar productos"
                  className="flex-1 min-w-0 px-3 py-2 border rounded-lg"
                />
                <select
                  value={sortBy}
                  onChange={(e) => updateParams({ sort: e.target.value === "name" ? null : e.target.value })}
                  aria-label="Ordenar por"
                  className="px-3 py-2 border rounded-lg text-sm"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2 mb-4 text-sm">
                <p role="status" className="text-gray-600 mr-auto">
                  {loading
                    ? "Cargando productos..."
                    : filtered.length === 0
                    ? "Sin resultados"
                    : `${(page - 1) * PAGE_SIZE + 1}–${(page - 1) * PAGE_SIZE + pageItems.length} de ${filtered.length} productos`}
                  {ratingsPending && " · Cargando valoraciones..."}
                </p>
                {activeFilters.map((filter) => (
                  <button key={filter.label} type="button" onClick={filter.clear} className="category-chip" aria-label={`Quitar filtro ${filter.label}`}>
                    {filter.label} <span aria-hidden>×</span>
                  </button>
                ))}
                {activeFilters.length > 1 && (
                  <button type="button" onClick={resetFilters} className="text-[var(--accent-soft)] hover:underline cursor-pointer">
                    Limpiar todo
                  </button>
                )}
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5" aria-hidden>
                  {Array.from({ length: 6 }, (_, i) => (
                    <div key={i} className="product-card h-80 animate-pulse" />
                  ))}
                </div>
              ) : error ? (
                <div className="text-center text-red-600 py-8">{error}</div>
              ) : filtered.length === 0 ? (
                <div className="filter-panel text-center py-12">
                  <p className="text-gray-600 mb-4">No se encontraron productos con estos filtros.</p>
                  <button type="button" onClick={resetFilters} className="btn-primary px-5 py-2 text-sm">
                    Ver todos los productos
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {pageItems.map((p) => (
                      <ShopCard
                        key={p.id}
                        product={p}
                        autoOpen={highlightedProductId === p.id}
                        onRatingLoaded={handleRatingLoaded}
                      />
                    ))}
                  </div>

                  {totalPages > 1 && (
                    <nav aria-label="Paginación" className="flex flex-wrap justify-center items-center gap-2 mt-8">
                      <button type="button" onClick={() => goToPage(page - 1)} disabled={page === 1} className="page-button">
                        ← Anterior
                      </button>
                      {getPageNumbers(page, totalPages).map((number, index) =>
                        number === null ? (
                          <span key={`gap-${index}`} className="px-1 text-gray-500">…</span>
                        ) : (
                          <button
                            key={number}
                            type="button"
                            onClick={() => goToPage(number)}
                            aria-current={number === page ? "page" : undefined}
                            className="page-button"
                          >
                            {number}
                          </button>
                        ),
                      )}
                      <button type="button" onClick={() => goToPage(page + 1)} disabled={page === totalPages} className="page-button">
                        Siguiente →
                      </button>
                    </nav>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
