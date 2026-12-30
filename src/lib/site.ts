/**
 * Central site identity and ReedStreams API endpoints.
 * Domain and Google Analytics id come from generated settings
 * (source of truth: site.settings.yml, synced by scripts/prepare-settings.mjs).
 */
import generatedSettings from "../generated/site.json";

export const SITE = {
  name: "MethStreams",
  url: generatedSettings.origin,
  host: generatedSettings.domain,
  googleAnalyticsId: generatedSettings.googleAnalyticsId,
  language: "en"
} as const;

export const API = {
  primaryOrigin: "https://reedstreams.pk",
  fallbackOrigin: "https://reedstreams.st",
  matchesPath: "/api/matches/all",
  streamPath: "/api/stream"
} as const;

/** Build an absolute URL on the canonical origin. */
export function absoluteUrl(pathOrUrl = "/"): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const p = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE.url}${p}`;
}

/** Canonical URL for a route. Every indexable route uses a trailing slash. */
export function canonicalUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  let clean = path.startsWith("/") ? path : `/${path}`;
  const [pathname, suffix = ""] = clean.split(/(?=[?#])/u);
  if (!pathname.endsWith("/") && !/\.[a-z0-9]{2,8}$/i.test(pathname)) clean = `${pathname}/${suffix}`;
  return absoluteUrl(clean);
}
