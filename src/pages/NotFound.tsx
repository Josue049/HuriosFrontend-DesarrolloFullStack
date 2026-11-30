import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="min-h-[60vh] flex flex-col items-center justify-center gap-4 bg-[var(--Primary_0)] p-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Página no encontrada</h1>
        <p className="text-gray-600">La dirección que abriste no existe.</p>
        <div className="flex gap-3">
          <Link to="/" className="px-4 py-2 rounded-md bg-[var(--Primary_5)] text-white">
            Ir al inicio
          </Link>
          <Link to="/products" className="px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-700">
            Ver productos
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
