export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** e.g. software-engineer → software-engineer-2 when n > 1 */
export function slugWithSuffix(base: string, n: number): string {
  const slug = base || "job";
  return n <= 1 ? slug : `${slug}-${n}`;
}
