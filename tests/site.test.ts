import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { classifyLeague } from "../src/lib/classify";
import { normalizeMatch, normalizeMatches, sortMatches, type RawMatch } from "../src/lib/normalize";
import { normalizeSnapshotPayload } from "../src/lib/client-data";
import { matchPath, matchSlug, slugify } from "../src/lib/slug";
import { renderCards } from "../src/lib/render";
import { LEAGUES, LEAGUE_ALIASES, getLeague } from "../src/lib/leagues";
import { etDayKey } from "../src/lib/format";

const START = Date.UTC(2026, 11, 30, 20, 0, 0); // 3:00 PM ET

function rawMatch(overrides: Partial<RawMatch> = {}): RawMatch {
  return {
    id: "test-match-1",
    title: "Team A vs Team B",
    category: "american-football",
    league_id: "nfl",
    league_name: "NFL",
    tag: "NFL",
    date: START,
    ends_at: START + 2 * 60 * 60 * 1000,
    sources: [{ id: "s1", name: "HD | NFL", source: "reed1", embedUrl: "https://example.com/embed/1", streamNo: 1 }],
    ...overrides
  };
}

describe("classifyLeague (MethStreams mapping)", () => {
  const cases: [Record<string, string>, string | null][] = [
    [{ leagueId: "nfl", leagueName: "NFL", category: "american-football" }, "nflstreams"],
    [{ leagueId: "nba", leagueName: "NBA", category: "basketball" }, "nbastreams"],
    [{ leagueId: "ncaa-football", leagueName: "NCAA College Football", category: "american-football" }, "cfbstreams"],
    [{ leagueId: "college-basketball", leagueName: "College Basketball", category: "basketball" }, "ncaab"],
    [{ leagueId: "nhl", leagueName: "NHL", category: "hockey" }, "nhlstreams"],
    [{ leagueId: "mlb", leagueName: "MLB", category: "baseball" }, "mlbstreams"],
    [{ leagueId: "wnba", leagueName: "WNBA", category: "basketball" }, "wnbastreams11"],
    [{ leagueId: "mma", leagueName: "Mixed Martial Arts", category: "fight" }, "mmastreams1"],
    [{ leagueId: "boxing", leagueName: "Boxing", category: "fight" }, "boxingstreams"],
    [{ leagueId: "aew", leagueName: "All Elite Wrestling", category: "fight" }, "aew"],
    [{ leagueId: "wwe", leagueName: "WWE", category: "fight" }, "wwestreams"],
    [{ leagueId: "mma", leagueName: "TNA Wrestling", tag: "Wrestling", category: "fight" }, "tna"],
    [{ leagueId: "premier-league", leagueName: "English Premier League", category: "football" }, "soccerstreams"],
    [{ leagueId: "laliga", leagueName: "Spanish LALIGA", category: "football" }, "soccerstreams"],
    [{ leagueId: "f1", leagueName: "Formula 1", category: "motor-sports" }, "f1streams"],
    [{ leagueId: "darts", leagueName: "PDC Darts", category: "darts", tag: "Darts", title: "World Championships" }, null],
    [{ leagueId: "nbl", leagueName: "NBL Basketball", category: "basketball", tag: "NBL" }, null],
    [{ leagueId: "multi-sport", leagueName: "International Sports", category: "other", tag: "Other" }, null]
  ];
  for (const [input, expected] of cases) {
    it(`${input.leagueId} -> ${expected ?? "ignored"}`, () => {
      expect(classifyLeague(input)).toBe(expected);
    });
  }
});

describe("normalize", () => {
  it("normalizes a mapped match, drops API images and sorts sources", () => {
    const match = normalizeMatch(
      rawMatch({
        scores: { home: "0", away: "0" },
        poster: "/api/images/x.jpg",
        league_logo: "/api/images/y.png",
        sources: [
          { id: "s2", name: "SD | NFL", source: "reed1", embedUrl: "https://example.com/embed/2", streamNo: 2 },
          { id: "s1", name: "HD | NFL", source: "reed1", embedUrl: "https://example.com/embed/1", streamNo: 1 },
          { id: "s1", name: "dup", source: "reed1", embedUrl: "https://example.com/dup", streamNo: 3 }
        ]
      })
    );
    expect(match).not.toBeNull();
    expect(match!.leagueSlug).toBe("nflstreams");
    expect(match!.sources.map((s) => s.id)).toEqual(["s1", "s2"]);
    expect(match!.sources[0].quality).toBe("HD");
    expect(JSON.stringify(match)).not.toContain("/api/images/");
  });

  it("ignores unmapped events and unusable records", () => {
    const list = normalizeMatches([
      rawMatch(),
      rawMatch({ id: "darts-1", league_id: "darts", league_name: "PDC Darts", category: "darts", tag: "Darts", title: "Darts final" }),
      rawMatch({ id: "no-date", date: "" }),
      rawMatch({ id: "test-match-1" }) // duplicate id
    ]);
    expect(list).toHaveLength(1);
    expect(list[0].leagueSlug).toBe("nflstreams");
  });

  it("accepts second-based timestamps and sorts chronologically", () => {
    const a = normalizeMatch(rawMatch({ id: "late", date: START + 3600_000 }));
    const b = normalizeMatch(rawMatch({ id: "early", date: (START - 3600_000) / 1000 }));
    expect(b!.startTime).toBe(START - 3600_000);
    expect(sortMatches([a!, b!]).map((m) => m.id)).toEqual(["early", "late"]);
  });
});

describe("snapshot payload (/data/matches.json)", () => {
  it("accepts already-normalized matches written by the build", () => {
    const match = normalizeMatch(rawMatch())!;
    const parsed = normalizeSnapshotPayload({ generatedAt: 1, source: "live", count: 1, matches: [match] });
    expect(parsed).toHaveLength(1);
    expect(parsed[0].id).toBe("test-match-1");
    expect(parsed[0].leagueSlug).toBe("nflstreams");
    expect(parsed[0].sources[0].embedUrl).toBe("https://example.com/embed/1");
  });

  it("still accepts raw feed records", () => {
    const parsed = normalizeSnapshotPayload([rawMatch({ id: "raw-1" })]);
    expect(parsed.map((m) => m.id)).toEqual(["raw-1"]);
  });

  it("ignores malformed payloads", () => {
    expect(normalizeSnapshotPayload(null)).toEqual([]);
    expect(normalizeSnapshotPayload({ matches: "nope" })).toEqual([]);
  });
});

describe("slugs and match paths", () => {
  it("builds the /stream/<id>/ route", () => {
    expect(matchPath({ id: "2026-27-world-championships-day-17-afternoon-session", title: "Darts" })).toBe(
      "/stream/2026-27-world-championships-day-17-afternoon-session/"
    );
  });
  it("slugifies special characters and bounds the length", () => {
    expect(slugify("Brighton & Hove Albion")).toBe("brighton-and-hove-albion");
    const long = matchSlug("x".repeat(300));
    expect(long.length).toBeLessThanOrEqual(96);
    expect(long).toMatch(/^[a-z0-9-]+$/);
    expect(long.endsWith("-" )).toBe(false);
  });
});

describe("league card rendering (unchanged MethStreams markup)", () => {
  it("groups by Eastern date and keeps the original card markup", () => {
    const match = normalizeMatch(rawMatch({ title: "Bears vs Packers & Co" }))!;
    const html = renderCards([match]);
    expect(html).toContain(`<h2>${etDayKey(match.startTime) === "2026-12-30" ? "Wednesday, December 30, 2026" : ""}</h2>`);
    expect(html).toContain('<a class="card" href="/stream/test-match-1/"');
    expect(html).toContain("Bears vs Packers &amp; Co");
    expect(html).toContain("Start time: 3:00 PM ET");
    expect(html).toContain('src="/assets/external/901df2aac396.png" alt="logo"');
    expect(html).not.toContain("card--");
  });
});

describe("league configuration", () => {
  it("has 15 canonical leagues, F1 + Soccer included and no zold", () => {
    expect(LEAGUES).toHaveLength(15);
    const slugs = LEAGUES.map((l) => l.slug);
    expect(slugs).not.toContain("zold");
    expect(slugs).toContain("f1streams");
    expect(slugs).toContain("soccerstreams");
    expect(Object.keys(LEAGUE_ALIASES).sort()).toEqual(["mmastreams", "wnbastreams"]);
    expect(getLeague("nhlstreams66").matchLeague).toBe("nhlstreams");
  });
  it("ships the generated logo, favicon set and web manifest", () => {
    const root = path.resolve(__dirname, "..");
    for (const rel of [
      "public/favicon.ico",
      "public/favicon-16x16.png",
      "public/favicon-32x32.png",
      "public/apple-touch-icon.png",
      "public/android-chrome-192x192.png",
      "public/android-chrome-512x512.png",
      "public/site.webmanifest",
      "public/img/logo.png",
      "public/img/logo.webp",
      "public/img/meth.png",
      "public/img/icon.png",
      "brand/methstreams-logo-master.png"
    ]) {
      expect(existsSync(path.join(root, rel)), rel).toBe(true);
    }
    const manifest = JSON.parse(readFileSync(path.join(root, "public/site.webmanifest"), "utf8"));
    expect(manifest.icons.map((icon: { src: string }) => icon.src)).toEqual([
      "/android-chrome-192x192.png",
      "/android-chrome-512x512.png"
    ]);
  });

  it("adds page-type specific preconnect hints and keeps acscdn off the homepage", () => {
    const root = path.resolve(__dirname, "..");
    const comp = readFileSync(path.join(root, "src/components/Preconnect.astro"), "utf8");
    for (const marker of [
      "https://s10.histats.com",
      "https://www.googletagmanager.com",
      "https://acscdn.com",
      "https://reedstreams.pk",
      "https://platform-api.sharethis.com",
      "https://st.chatango.com"
    ]) {
      expect(comp).toContain(marker);
    }
    const read = (rel: string) => readFileSync(path.join(root, rel), "utf8");
    expect(read("src/pages/index.astro")).toMatch(/<Preconnect ga popunder=\{false\} \/>/);
    expect(read("src/pages/league/[slug].astro")).toContain("<Preconnect ga popunder />");
    expect(read("src/pages/category/wwe-aew/index.astro")).toContain("<Preconnect ga popunder />");
    expect(read("src/pages/stream/[slug].astro")).toMatch(/<Preconnect popunder stream streamOrigin=\{streamOrigin\} \/>/);
    expect(read("src/pages/watch/index.astro")).toContain("<Preconnect popunder stream />");
    expect(read("src/pages/404.astro")).toContain("<Preconnect popunder />");
    // Header uses the small WebP logo
    expect(read("src/components/Header.astro")).toContain('src="/img/logo.webp"');
  });

  it("lazy-loads card logos after the first two cards", () => {
    const a = normalizeMatch(rawMatch({ id: "one" }))!;
    const b = normalizeMatch(rawMatch({ id: "two" }))!;
    const c = normalizeMatch(rawMatch({ id: "three" }))!;
    const html = renderCards([a, b, c]);
    const imgs = html.match(/<img [^>]*alt="logo"[^>]*>/g) ?? [];
    expect(imgs).toHaveLength(3);
    expect(imgs[0]).not.toContain("loading=");
    expect(imgs[1]).not.toContain("loading=");
    expect(imgs[2]).toContain('loading="lazy"');
    expect(imgs[2]).toContain('decoding="async"');
  });

  it("injects Histats sitewide and Adcash pop-under everywhere except the homepage", () => {
    const root = path.resolve(__dirname, "..");
    const comp = readFileSync(path.join(root, "src/components/SiteScripts.astro"), "utf8");
    for (const marker of [
      "1,5068826,4,0,0,0,00010000",
      "//s10.histats.com/js15_as.js",
      "//sstatic1.histats.com/0.gif?5068826&101",
      'id="aclib"',
      "//acscdn.com/script/aclib.js",
      "zoneId: '12576358'"
    ]) {
      expect(comp).toContain(marker);
    }
    const home = readFileSync(path.join(root, "src/pages/index.astro"), "utf8");
    expect(home).toMatch(/<SiteScripts\s+popunder=\{false\}\s*\/>/);
    for (const rel of [
      "src/pages/league/[slug].astro",
      "src/pages/stream/[slug].astro",
      "src/pages/category/wwe-aew/index.astro",
      "src/pages/watch/index.astro",
      "src/pages/404.astro"
    ]) {
      expect(readFileSync(path.join(root, rel), "utf8")).toContain("<SiteScripts />");
    }
  });

  it("footers use the current year dynamically and never a hardcoded year", () => {
    const root = path.resolve(__dirname, "..");
    const files = [
      "src/components/LeagueFooter.astro",
      "src/pages/index.astro",
      "src/pages/category/wwe-aew/index.astro",
      "src/pages/stream/[slug].astro",
      "src/pages/watch/index.astro",
      "src/pages/404.astro"
    ];
    for (const rel of files) {
      const text = readFileSync(path.join(root, rel), "utf8");
      expect(text).toContain("&copy; {year}");
      expect(text).toMatch(/new Date\(\)\.getFullYear\(\)/);
      expect(text).not.toMatch(/&copy;\s*20\d{2}/);
    }
  });

  it("every league has meta, h1, local logo and either no article or a full one", () => {
    const pub = path.resolve(__dirname, "..", "public");
    for (const league of LEAGUES) {
      expect(league.title).toMatch(/^.+ Streams - Live .+, HD Streaming Links - MethStreams$/);
      expect(league.title.length).toBeLessThanOrEqual(80);
      expect(league.h1).toContain("Streams Schedule");
      expect(league.metaDescription.length).toBeGreaterThan(60);
      expect(league.keywords).toContain("MethStreams");
      expect(league.article.length === 0 || league.article.length > 500).toBe(true);
      expect(existsSync(path.join(pub, league.logo.replace(/^\//, "")))).toBe(true);
    }
    // The rebuilt F1 + Soccer pages (and CFB/NHL) must carry a full article.
    for (const slug of ["f1streams", "soccerstreams", "cfbstreams", "nhlstreams", "nflstreams"]) {
      expect(getLeague(slug).article.length).toBeGreaterThan(1500);
    }
  });
});
