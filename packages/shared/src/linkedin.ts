const LINKEDIN_PROFILE_PATHS = ["in", "pub"] as const;

export function normalizeLinkedInUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return trimmed;
  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

function isLinkedInHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return host === "linkedin.com" || host.endsWith(".linkedin.com");
}

export function isLinkedInProfileUrl(raw: string): boolean {
  try {
    const url = new URL(normalizeLinkedInUrl(raw));
    if (!isLinkedInHost(url.hostname)) return false;

    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return false;

    const section = parts[0];
    if (!LINKEDIN_PROFILE_PATHS.includes(section as (typeof LINKEDIN_PROFILE_PATHS)[number])) {
      return false;
    }

    const slug = parts[1]?.trim();
    return Boolean(slug && /^[\w%-]+$/i.test(slug));
  } catch {
    return false;
  }
}

export function validateLinkedInUrl(
  url: string | null | undefined,
  required = true,
): { ok: true; value: string | null } | { ok: false; message: string } {
  const trimmed = url?.trim() ?? "";

  if (!trimmed) {
    if (required) {
      return { ok: false, message: "LinkedIn profile URL is required" };
    }
    return { ok: true, value: null };
  }

  const normalized = normalizeLinkedInUrl(trimmed);

  if (!isLinkedInProfileUrl(normalized)) {
    return {
      ok: false,
      message:
        "Enter a valid LinkedIn profile URL (e.g. https://www.linkedin.com/in/yourname)",
    };
  }

  return { ok: true, value: normalized };
}
