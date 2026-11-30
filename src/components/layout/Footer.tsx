import React from "react";
import { Link } from "react-router-dom";
import Logo from "../ui/Logo";

/*
 Footer.tsx
 - Pie de página con información básica y enlaces SPA.
*/

const Footer: React.FC = () => {
  return (
    <footer className="site-footer text-white mt-10">
      <div className="relative z-10 max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 md:grid-cols-[2fr_1fr_1.4fr] gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <Logo />
          <span className="hidden sm:block h-10 w-px bg-white/40 rotate-[20deg]" aria-hidden />
          <p className="text-sm text-white/80">
            Repuestos y accesorios.
            <br />
            Calidad y respaldo.
          </p>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Enlaces</h3>
          <ul className="space-y-1 text-sm">
            <li><Link to="/" className="text-white/80 hover:underline">Inicio</Link></li>
            <li><Link to="/products" className="text-white/80 hover:underline">Productos</Link></li>
            <li><Link to="/about" className="text-white/80 hover:underline">Nosotros</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Contacto</h3>
          <p className="flex items-center gap-3 text-sm text-white/80 mb-2">
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
              <path d="M5 4h4l2 5-2.500 1.500a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
            </svg>
            (01) 234-5678
          </p>
          <p className="flex items-center gap-3 text-sm text-white/80">
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
              <path d="M3 6h18v12H3V6zm0 1l9 7 9-7" />
            </svg>
            contacto@hurios.com
          </p>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/10 text-center py-3 text-sm text-white/60">
        © {new Date().getFullYear()} Hurios Rally. Todos los derechos reservados.
      </div>
    </footer>
  );
};

export default Footer;
