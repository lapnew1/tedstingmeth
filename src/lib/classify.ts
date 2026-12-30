import type { LeagueSlug } from "./leagues";

export interface ClassifiableMatch {
  leagueId?: string | null;
  leagueName?: string | null;
  tag?: string | null;
  category?: string | null;
  title?: string | null;
}

/**
 * Assign every ReedStreams event to exactly one fixed MethStreams league page.
 * Events that do not belong to one of our named leagues (darts, tennis, golf,
 * NBL, multi-sport, …) return null and are ignored by the site (no page,
 * no listing, no sitemap entry).
 */
export function classifyLeague(match: ClassifiableMatch): LeagueSlug | null {
  const id = String(match.leagueId ?? "").trim().toLowerCase();
  const name = String(match.leagueName ?? "").trim().toLowerCase();
  const tag = String(match.tag ?? "").trim().toLowerCase();
  const category = String(match.category ?? "").trim().toLowerCase();
  const title = String(match.title ?? "").trim().toLowerCase();
  const hay = `${id} ${name} ${tag} ${title}`.replace(/\s+/gu, " ");

  // Wrestling promotions first: they share the "fight" category with MMA/boxing.
  if (id === "aew" || /\baew\b|all elite wrestling|aew dynamite|aew collision|aew rampage/u.test(hay)) {
    return "aew";
  }
  if (
    id === "wwe" ||
    /\bwwe\b|smackdown|wrestlemania|royal rumble|summerslam|survivor series|monday night raw|wwe raw|wwe nxt/u.test(hay)
  ) {
    return "wwestreams";
  }
  if (/\btna\b|impact wrestling|total nonstop action/u.test(hay) || (category === "fight" && /\bwrestling\b/u.test(tag))) {
    return "tna";
  }
  if (id === "boxing" || /\bboxing\b/u.test(hay)) {
    return "boxingstreams";
  }
  if (
    ["ufc", "mma", "bellator", "pfl"].includes(id) ||
    /\bufc\b|\bmma\b|mixed martial arts|fight night|bellator|\bpfl\b/u.test(hay)
  ) {
    return "mmastreams1";
  }

  if (id === "wnba" || /\bwnba\b/u.test(hay)) {
    return "wnbastreams11";
  }
  if (
    ["college-basketball", "ncaab", "ncaa-basketball", "cbb", "mens-college-basketball"].includes(id) ||
    /\bncaab\b|college basketball|march madness|ncaa basketball/u.test(hay)
  ) {
    return "ncaab";
  }
  if (id === "nba" || /\bnba\b/u.test(hay)) {
    return "nbastreams";
  }

  if (
    ["college-football", "ncaa-football", "ncaaf", "cfb", "ncaa"].includes(id) ||
    /\bcfb\b|\bncaaf\b|college football|ncaa football/u.test(hay)
  ) {
    return "cfbstreams";
  }
  if (id === "nfl" || /\bnfl\b/u.test(hay)) {
    return "nflstreams";
  }

  if (id === "mlb" || category === "baseball" || /\bmlb\b|major league baseball|world series/u.test(hay)) {
    return "mlbstreams";
  }
  if (id === "nhl" || category === "hockey" || /\bnhl\b|stanley cup|ice hockey/u.test(hay)) {
    return "nhlstreams";
  }

  if (
    category === "football" ||
    category === "soccer" ||
    /premier league|la liga|laliga|serie a|ligue 1|bundesliga|major league soccer|\bmls\b|champions league|europa league|conference league|uefa|copa america|copa libertadores|club world cup/u.test(
      hay
    )
  ) {
    return "soccerstreams";
  }

  if (
    category === "motor-sports" ||
    category === "motorsport" ||
    category === "motor sports" ||
    ["f1", "formula-1", "formula-one", "formula 1", "motogp", "nascar", "indycar", "wec", "wrc"].includes(id) ||
    /\bf1\b|formula 1|formula one|grand prix|nascar|motogp|indycar/u.test(hay)
  ) {
    return "f1streams";
  }

  // Everything else (darts, tennis, golf, NBL, multi-sport, …) is ignored.
  return null;
}
