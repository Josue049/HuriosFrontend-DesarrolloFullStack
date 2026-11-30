/** Mensaje de un error capturado, o el texto alternativo si no trae uno. */
export function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}
