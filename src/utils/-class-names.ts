// Joins class parts, skipping empty ones. A caller's className is appended last, as Ember merges `class`.
export function classNames(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
