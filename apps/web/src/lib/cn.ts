/** Joins class names, skipping falsy values. Deliberately tiny; no runtime dependency. */
export function cn(
  ...values: Array<string | number | bigint | boolean | null | undefined>
): string {
  return values.filter((v): v is string => typeof v === 'string' && v.length > 0).join(' ');
}
