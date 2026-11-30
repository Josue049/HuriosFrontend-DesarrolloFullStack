import { API_BASE_URL } from "../config/api";

// El backend envía LocalDateTime sin zona horaria. El servidor desplegado usa UTC;
// uno local usa la hora de esta misma máquina.
const SERVER_USES_UTC = !/\/\/(localhost|127\.0\.0\.1)/.test(API_BASE_URL);

export function parseServerDate(value: string, serverUsesUtc: boolean = SERVER_USES_UTC): Date {
  // Date solo garantiza hasta milisegundos
  const trimmed = value.replace(/(\.\d{3})\d+/, "$1");
  const hasZone = /(Z|[+-]\d{2}:?\d{2})$/i.test(trimmed);
  return new Date(!hasZone && serverUsesUtc ? `${trimmed}Z` : trimmed);
}

/** Clave YYYY-MM-DD en la hora local del navegador. */
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
