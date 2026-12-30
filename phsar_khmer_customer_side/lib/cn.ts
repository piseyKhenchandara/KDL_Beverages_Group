/**
 * Joins class names, dropping falsy entries.
 *
 * Deliberately not `tailwind-merge`: every component here owns a fixed set of
 * base classes and callers only append, so there is nothing to de-conflict.
 */
export function cn(
  ...parts: Array<string | false | null | undefined>
): string {
  return parts.filter(Boolean).join(" ");
}
