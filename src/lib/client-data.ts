/** Browser-side data helpers shared by league schedule refresh, the fallback player and 404 recovery. */
import { API } from "./site";
import { normalizeMatches, type Match } from "./normalize";
import { matchPath } from "./slug";

async function request(url: string, timeoutMs: number, cache: RequestCache = "no-store"): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      mode: "cors",
      cache,
      headers: { Accept: "application/json" },
      signal: controller.signal
    });
  } finally {
    window.clearTimeout(timer);
  }
}

/** Fetch the live ReedStreams feed from the primary origin, then the fallback origin. */
export async function fetchLiveMatches(timeoutMs = 10_000): Promise<Match[]> {
  const errors: string[] = [];
  for (const origin of [API.primaryOrigin, API.fallbackOrigin]) {
    try {
      const response = await request(`${origin}${API.matchesPath}`, timeoutMs);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const matches = normalizeMatches(await response.json());
      if (!matches.length) throw new Error("empty feed");
      return matches;
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }
  throw new Error(errors.join("; "));
}

/**
 * Set of canonical match paths that exist as static pages in this deployment.
 * Returns null when the manifest cannot be loaded, in which case callers route
 * refreshed matches to the live fallback player (/watch/?id=...).
 */
export async function fetchBuiltMatchPaths(): Promise<Set<string> | null> {
  try {
    const response = await request("/data/built-matches.json", 8_000, "no-store");
    if (!response.ok) return null;
    const data = (await response.json()) as { paths?: unknown };
    if (!Array.isArray(data.paths)) return null;
    return new Set(data.paths.filter((item): item is string => typeof item === "string"));
  } catch {
    return null;
  }
}

function isNormalizedMatch(value: unknown): value is Match {
  if (!value || typeof value !== "object") return false;
  const m = value as Record<string, unknown>;
  return (
    typeof m.id === "string" &&
    typeof m.title === "string" &&
    typeof m.startTime === "number" &&
    typeof m.endTime === "number" &&
    typeof m.leagueSlug === "string" &&
    Array.isArray(m.sources)
  );
}

/**
 * Parse the build snapshot served at /data/matches.json. The build writes
 * already-normalized Match objects (startTime/leagueSlug/sources); raw
 * ReedStreams feed arrays are still accepted as a fallback shape.
 */
export function normalizeSnapshotPayload(payload: unknown): Match[] {
  const list = Array.isArray(payload)
    ? payload
    : payload && typeof payload === "object" && Array.isArray((payload as { matches?: unknown }).matches)
      ? (payload as { matches: unknown[] }).matches
      : [];
  const normalized = list.filter(isNormalizedMatch);
  if (normalized.length) return normalized;
  return normalizeMatches(list);
}

/** Build-time normalized snapshot; used only as a last resort by the fallback player. */
export async function fetchSnapshotMatches(): Promise<Match[]> {
  try {
    const response = await request("/data/matches.json", 8_000, "no-store");
    if (!response.ok) return [];
    return normalizeSnapshotPayload(await response.json());
  } catch {
    return [];
  }
}

/** Canonical static page when it is known to exist, otherwise the live fallback player. */
export function matchHref(match: Pick<Match, "id" | "title">, builtPaths: Set<string> | null): string {
  const canonical = matchPath(match);
  if (builtPaths?.has(canonical)) return canonical;
  return `/watch/?id=${encodeURIComponent(match.id)}`;
}
