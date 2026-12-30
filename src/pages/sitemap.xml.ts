import type { APIRoute } from "astro";
import { getMatchesData } from "../lib/data.server";
import { etDayKey } from "../lib/format";
import { LEAGUES } from "../lib/leagues";
import { sortMatches } from "../lib/normalize";
import { absoluteUrl } from "../lib/site";
import { matchPath } from "../lib/slug";

/**
 * XML sitemap with only canonical, indexable URLs:
 *  - home page
 *  - the 15 canonical league pages (F1 and Soccer included, zold removed)
 *  - the WWE/AEW category hub
 *  - every match page generated from the ReedStreams feed for this build
 * Excludes redirect aliases (mmastreams, wnbastreams, /line/), /watch/, /data/,
 * 404 and anything else that is not indexable.
 */
function escapeXml(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\ufffe\uffff]/gu, "")
    .replace(/&/gu, "&amp;")
    .replace(/</gu, "&lt;")
    .replace(/>/gu, "&gt;")
    .replace(/"/gu, "&quot;")
    .replace(/'/gu, "&apos;");
}

interface Entry {
  path: string;
  lastmod: string;
  changefreq: "daily" | "weekly" | "monthly";
}

export const GET: APIRoute = async () => {
  const { matches, fetchedAt } = await getMatchesData();
  const buildDay = etDayKey(fetchedAt);

  const staticEntries: Entry[] = [
    { path: "/", lastmod: buildDay, changefreq: "daily" },
    ...LEAGUES.map(
      (league): Entry => ({
        path: `/league/${league.slug}/`,
        lastmod: buildDay,
        changefreq: "daily"
      })
    ),
    { path: "/category/wwe-aew/", lastmod: buildDay, changefreq: "daily" }
  ];

  const matchEntries: Entry[] = sortMatches(matches).map((match) => ({
    path: matchPath(match),
    lastmod: buildDay,
    changefreq: "daily"
  }));

  const seen = new Set<string>();
  const entries: Entry[] = [];
  for (const entry of [...staticEntries, ...matchEntries]) {
    const cleanPath = entry.path.startsWith("/") ? entry.path : `/${entry.path}`;
    if (seen.has(cleanPath)) continue;
    seen.add(cleanPath);
    entries.push({ ...entry, path: cleanPath });
  }

  const rows = entries
    .map((entry) => {
      const loc = escapeXml(absoluteUrl(entry.path));
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${entry.lastmod}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows}\n</urlset>\n`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8"
    }
  });
};
