import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Hero from "../components/layout/Hero";
import BrandsCarousel from "../components/product/BrandsCarousel";
import ShopCard, { type Product } from "../components/product/ShopCard";
import Footer from "../components/layout/Footer";
import useReveal from "../hooks/useReveal";
import { getAllProducts } from "../api/products";
import { getErrorMessage } from "../utils/errors";

function SectionHeader({ title, to }: { title: string; to?: string }) {
  return (
    <div className="flex items-center justify-between gap-3 mb-5">
      <h2 className="section-title">{title}</h2>
      {to && (
        <Link to={to} className="text-sm text-white hover:underline whitespace-nowrap">
          Ver más <span aria-hidden>→</span>
        </Link>
      )}
    </div>
  );
}

const Home: React.FC = () => {
  useReveal();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Los más recientes primero (el id crece con cada alta)
  const sortedProducts = [...products].sort((a, b) => b.id - a.id);
  const newest = sortedProducts.slice(0, 4);
  const others = sortedProducts.slice(4, 8);

  useEffect(() => {
    (async () => {
      try {
        const data = await getAllProducts();
        setProducts(data);
      } catch (err: unknown) {
        setError(getErrorMessage(err, "Error al cargar productos"));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-grow">
        <Hero />

        <section data-reveal className="max-w-6xl mx-auto px-4 pt-8 pb-6">
          <SectionHeader title="Nuevos repuestos" to="/products" />
          {loading ? (
            <div className="text-center py-10 text-gray-500">Cargando productos...</div>
          ) : error ? (
            <div className="text-center text-red-600 py-10">{error}</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {newest.map((product) => (
                <ShopCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

        <section className="max-w-6xl mx-auto px-4 py-4">
          <SectionHeader title="Marcas asociadas" />
          <BrandsCarousel />
        </section>

        {/* Aún no hay datos públicos de ventas: se muestran los siguientes productos */}
        <section data-reveal className="max-w-6xl mx-auto px-4 pt-4 pb-6">
          <SectionHeader title="Los más vendidos" to="/products" />
          {loading ? (
            <div className="text-center py-10 text-gray-500">Cargando productos...</div>
          ) : error ? (
            <div className="text-center text-red-600 py-10">{error}</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {others.map((product) => (
                <ShopCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Home;