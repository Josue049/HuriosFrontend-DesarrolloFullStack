/** Páginas visibles en el paginador; null representa un salto ("…"). */
export function getPageNumbers(current: number, total: number): (number | null)[] {
  const visible = [...new Set([1, current - 1, current, current + 1, total])]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);

  const result: (number | null)[] = [];
  visible.forEach((page, index) => {
    const previous = visible[index - 1];
    if (index > 0 && page - previous === 2) result.push(page - 1);
    else if (index > 0 && page - previous > 2) result.push(null);
    result.push(page);
  });
  return result;
}
