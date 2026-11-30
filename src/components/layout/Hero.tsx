import React from "react";
import { Link } from "react-router-dom";

const FEATURES = [
  { label: "Productos garantizados", icon: "M12 3l8 3v6c0 4.5-3.4 7.9-8 9-4.6-1.1-8-4.5-8-9V6l8-3zm-3.5 9l2.5 2.5 4.5-5" },
  { label: "Envíos a todo el Perú", icon: "M2 6h12v10H2V6zm12 4h4l4 3v3h-8v-6zM6.5 19.5a1.8 1.8 0 100-3.6 1.8 1.8 0 000 3.6zm11 0a1.8 1.8 0 100-3.6 1.8 1.8 0 000 3.6z" },
  { label: "Pagos seguros", icon: "M3 5h18v14H3V5zm0 5h18M7 15h4" },
  { label: "Asesoría personalizada", icon: "M4 15v-3a8 8 0 0116 0v3M4 13h3v6H5a1 1 0 01-1-1v-5zm16 0h-3v6h2a1 1 0 001-1v-5zm-2 6c0 1.5-2 2.5-5 2.5" },
];

const Hero: React.FC = () => {
  return (
    <section className="relative">
      <div className="hero">
        <div className="hero-art" aria-hidden />
        <div className="relative z-10 max-w-6xl mx-auto px-5 pt-10 pb-20 md:pt-12 md:pb-24">
          <p className="hero-kicker">
            <span>Rep</span>uestos y accesorios
          </p>
          <h1 className="hero-title">
            <span>Hurios</span>
            <span className="hero-title-rally">
              Rally
              <i className="checkers" aria-hidden />
            </span>
          </h1>
          <p className="hero-lead">Calidad, rendimiento y respaldo para tu vehículo.</p>
          <Link to="/products" className="btn-primary hero-cta">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M7 18a2 2 0 100 4 2 2 0 000-4zm10 0a2 2 0 100 4 2 2 0 000-4zM1 2v2h2l3.6 7.6-1.4 2.5c-.7 1.300.2 2.900 1.800 2.900h12v-2H7.400l1.100-2h7.500c.8 0 1.400-.4 1.700-1l3.600-6.500A1 1 0 0020.400 4H5.200L4.300 2H1z" />
            </svg>
            Ver productos
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>

      <div className="relative z-20 max-w-6xl mx-auto px-4 -mt-7">
        <ul className="feature-bar">
          {FEATURES.map((feature) => (
            <li key={feature.label}>
              <svg className="w-7 h-7 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={feature.icon} />
              </svg>
              <span>{feature.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Hero;
