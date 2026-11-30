// src/components/BrandsCarousel.tsx
import React, { useEffect, useRef } from "react";

/*
 BrandsCarousel.tsx
 - Carrusel continuo horizontal sin librerías.
 - Duplicamos los items en DOM para crear loop infinito.
 - Se mueve modificando scrollLeft con requestAnimationFrame.
 - Pausa on hover (accesible).
*/

// Primero las marcas destacadas y después el resto
const FEATURED = [13, 4, 5, 6, 7];
const logos = [
  ...FEATURED,
  ...Array.from({ length: 20 }, (_, i) => i + 1).filter((n) => !FEATURED.includes(n)),
].map((n) => `/assets/imgs/marca${n}.webp`);

const BrandsCarousel: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const pausedRef = useRef(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Si no hay suficiente ancho, no animamos
    const speed = 0.5; // px per tick (ajustable)
    // asegurar que content sea lo suficientemente largo; duplicar manualmente en render

    const step = () => {
      if (!el || pausedRef.current) {
        rafRef.current = requestAnimationFrame(step);
        return;
      }
      // avance
      el.scrollLeft += speed;
      // cuando lleguemos a la mitad (porque duplicamos), resetear
      if (el.scrollLeft >= el.scrollWidth / 2) {
        el.scrollLeft = 0;
      }
      rafRef.current = requestAnimationFrame(step);
    };

    // iniciar animación
    rafRef.current = requestAnimationFrame(step);

    // limpiar
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="flex gap-3 overflow-hidden no-scrollbar"
      onMouseEnter={() => { pausedRef.current = true; }}
      onMouseLeave={() => { pausedRef.current = false; }}
      aria-label="Carrusel de marcas"
    >
      {/* renderizamos logos dos veces para efecto loop */}
      {[...logos, ...logos].map((src, idx) => (
        <div key={idx} className="brand-tile">
          <img src={src} alt={`logo-${idx}`} className="max-h-11 max-w-[80%] object-contain" />
        </div>
      ))}
    </div>
  );
};

export default BrandsCarousel;
