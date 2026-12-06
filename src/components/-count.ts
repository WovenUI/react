// Badge text for a count; null when no count is given, so 0 still renders.
export function formatCount(count: number | null | undefined, locale: string | undefined): string | null {
  if (count === undefined || count === null) return null;
  return new Intl.NumberFormat(locale || navigator.language).format(count);
}
