export const SITE_CONFIG = {
  name: "StudentKit",
  tagline: "Everything Students Need. One Free Platform.",
  description:
    "Free, privacy-first student productivity platform with 30+ browser-based tools for PDFs, studying, assignments, academic calculators, study planning, and citations.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://studentkit.toolskits.workers.dev",
  author: "StudentKit",
  email: "privacy@studentkit.app",
};

export function absoluteUrl(path: string): string {
  const base = SITE_CONFIG.url.replace(/\/$/, "");
  if (!path || path === "/") return `${base}/`;
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  if (cleanPath.endsWith(".xml") || cleanPath.endsWith(".txt") || cleanPath.endsWith("/")) {
    return `${base}${cleanPath}`;
  }
  return `${base}${cleanPath}/`;
}
