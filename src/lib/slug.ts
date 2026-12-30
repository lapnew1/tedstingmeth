/**
 * URL-safe slug helpers shared by the build, sitemap and browser scripts.
 * Output only ever contains [a-z0-9-], so generated paths never need
 * percent-encoding and can never introduce XML-unsafe characters.
 */

const SPECIAL_LETTERS: Record<string, string> = {
  ß: "ss",
  æ: "ae",
  œ: "oe",
  ø: "o",
  ł: "l",
  đ: "d",
  ð: "d",
  þ: "th",
  ı: "i",
  ħ: "h",
  ŋ: "n",
  ŧ: "t"
};

/** FNV-1a 32-bit hash rendered as 8 lowercase hex characters. */
export function shortHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/**
 * Convert arbitrary text to a clean ASCII slug.
 * "Brighton & Hove Albion" -> "brighton-and-hove-albion"
 * "Atlético Madrid" -> "atletico-madrid"
 */
export function slugify(input: string, maxLength = 96): string {
  if (typeof input !== "string") return "";
  let value = input.trim().toLowerCase();
  value = value.replace(/ß|æ|œ|ø|ł|đ|ð|þ|ı|ħ|ŋ|ŧ/gu, (char) => SPECIAL_LETTERS[char] ?? char);
  value = value.replace(/&/gu, " and ").replace(/\+/gu, " plus ");
  value = value.replace(/['’‘`´]/gu, "");
  value = value.normalize("NFKD").replace(/[\u0300-\u036f]/gu, "");
  value = value.replace(/[^a-z0-9]+/gu, "-").replace(/^-+|-+$/gu, "").replace(/-{2,}/gu, "-");
  if (value.length > maxLength) {
    value = value.slice(0, maxLength).replace(/-+$/gu, "");
  }
  return value;
}

/** ReedStreams event ID -> deterministic, bounded, URL-safe slug. */
export function matchSlug(id: string, title = ""): string {
  const source = (id || title || "match").trim();
  const full = slugify(source, 500) || "match";
  if (full.length <= 96) return full;
  const shortened = full.slice(0, 87).replace(/-+$/gu, "");
  return `${shortened}-${shortHash(source)}`;
}

export interface MatchIdentity {
  id: string;
  title: string;
}

/**
 * Canonical match route: /stream/<event-id-slug>/
 * Mirrors the original MethStreams URL layout (/stream/<slug>/) so the old
 * pattern, sitemap and internal links stay familiar.
 */
export function matchPath(match: MatchIdentity): string {
  return `/stream/${matchSlug(match.id, match.title)}/`;
}
