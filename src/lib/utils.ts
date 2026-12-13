export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function safeNextPath(value: string | string[] | undefined, fallback = "/feed") {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (!candidate) return fallback;
  if (!candidate.startsWith("/") || candidate.startsWith("//")) return fallback;
  return candidate;
}

export function loginPath(returnTo: string) {
  return `/auth?next=${encodeURIComponent(returnTo)}`;
}

export function redirectToLogin(returnTo: string) {
  if (typeof window === "undefined") return;
  window.location.assign(loginPath(returnTo));
}

export function charLength(value: string) {
  return Array.from(value).length;
}

export function truncateChars(value: string, max: number) {
  const characters = Array.from(value);
  return characters.length <= max ? value : characters.slice(0, max).join("");
}

export function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
