/** Tiny className combiner (clsx-lite). */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
