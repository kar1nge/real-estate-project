export function publicSiteUrl(path: string): string {
  const configured = import.meta.env.VITE_PUBLIC_SITE_URL?.trim();
  const base = configured || window.location.origin.replace(/^(https?:\/\/)cms\./i, "$1");
  return new URL(path, base).toString();
}
