export const DEFAULT_LOOM_VIDEO_INSTRUCTIONS =
  "Please record a 3–5 minute video introducing yourself and your relevant experience. Upload to Loom, click Share, and paste the link below.";

export function isLoomShareUrl(raw: string): boolean {
  try {
    const url = new URL(raw.trim());
    const host = url.hostname.toLowerCase();
    if (host !== "loom.com" && host !== "www.loom.com") return false;
    return url.pathname.startsWith("/share/");
  } catch {
    return false;
  }
}

/** Extract Loom share id for embed URLs, e.g. https://www.loom.com/share/abc123 */
export function loomShareIdFromUrl(raw: string): string | null {
  if (!isLoomShareUrl(raw)) return null;
  const parts = new URL(raw.trim()).pathname.split("/").filter(Boolean);
  const shareIdx = parts.indexOf("share");
  if (shareIdx === -1 || shareIdx + 1 >= parts.length) return null;
  return parts[shareIdx + 1] ?? null;
}

export function loomEmbedUrl(raw: string): string | null {
  const id = loomShareIdFromUrl(raw);
  return id ? `https://www.loom.com/embed/${id}` : null;
}

export function validateLoomVideoUrl(
  url: string | null | undefined,
  required: boolean,
): { ok: true; value: string | null } | { ok: false; message: string } {
  const trimmed = url?.trim() ?? "";

  if (!trimmed) {
    if (required) {
      return { ok: false, message: "Loom video link is required" };
    }
    return { ok: true, value: null };
  }

  if (!isLoomShareUrl(trimmed)) {
    return {
      ok: false,
      message: "Paste a valid Loom share link (e.g. https://www.loom.com/share/...)",
    };
  }

  return { ok: true, value: trimmed };
}
