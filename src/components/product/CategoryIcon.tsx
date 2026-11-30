const PATHS: Record<string, string> = {
  Todos: "M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 0h6v6h-6v-6z",
  Motor: "M7 8h8l3 3h2v6h-2l-2 2H8l-2-3H3v-5h3l1-3zm2-3h6M12 5v3",
  Neumáticos: "M12 21a9 9 0 100-18 9 9 0 000 18zm0-5a4 4 0 100-8 4 4 0 000 8zm0-13v5m0 8v5M3 12h5m8 0h5",
  Carrocería: "M3 16v-3l3-6h10l5 6v3h-2M7 16h8M5 18a2 2 0 100-4 2 2 0 000 4zm12 0a2 2 0 100-4 2 2 0 000 4z",
  Filtros: "M3 5h18l-7 8v6l-4 2v-8L3 5z",
  Suspensión: "M9 3h6M12 3v3m-4 2l8 2-8 3 8 3-8 3m4 0v1m-3 1h6",
  Frenos: "M12 21a9 9 0 100-18 9 9 0 000 18zm0-6a3 3 0 100-6 3 3 0 000 6zM12 6h.01M18 12h.01M12 18h.01M6 12h.01",
  Eléctrico: "M13 2L4 14h7v8l9-12h-7V2z",
  Accesorios: "M4 14a8 8 0 0116 0v3H9l-2-3H4zm8-2h8",
  Transmisión: "M6 9a3 3 0 100 6 3 3 0 000-6zm12-3a5 5 0 100 10 5 5 0 000-10zM6 9l12-3M6 15l12 1",
  Lubricantes: "M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z",
};

export default function CategoryIcon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  return (
    <svg className={`shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={PATHS[name] || PATHS.Todos} />
    </svg>
  );
}
