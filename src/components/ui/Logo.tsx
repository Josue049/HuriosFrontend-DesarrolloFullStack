/** Logotipo horizontal de Hurios Rally (pensado para fondos oscuros). */
export default function Logo({ className = "h-10 sm:h-11" }: { className?: string }) {
  return (
    <img
      src="/assets/imgs/logo_hurios.webp"
      alt="Hurios Rally"
      width={900}
      height={148}
      className={`w-auto max-w-full ${className}`}
    />
  );
}
