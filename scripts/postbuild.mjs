#!/usr/bin/env node
/**
 * Post-build guardrails for the MethStreams Astro site.
 * Fails the build if required output files are missing, the sitemap is not
 * canonical/valid, the removed zold page or ad/Cloudflare code appears in the
 * output, or the built manifest does not match the generated match pages.
 */
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { loadSettings, root } from "./lib/settings.mjs";

const dist = path.join(root, "dist");
const settings = loadSettings();
const ORIGIN = settings.origin;

function fail(message) {
  console.error(`\n[postbuild] FAILED: ${message}`);
  process.exit(1);
}

const requiredFiles = [
  "index.html",
  "404.html",
  "CNAME",
  "robots.txt",
  "sitemap.xml",
  "watch/index.html",
  "data/matches.json",
  "data/built-matches.json",
  "league/nflstreams/index.html",
  "league/nbastreams/index.html",
  "league/wnbastreams11/index.html",
  "league/nhlstreams/index.html",
  "league/nhlstreams66/index.html",
  "league/mlbstreams/index.html",
  "league/mmastreams1/index.html",
  "league/boxingstreams/index.html",
  "league/cfbstreams/index.html",
  "league/f1streams/index.html",
  "league/ncaab/index.html",
  "league/wwestreams/index.html",
  "league/tna/index.html",
  "league/aew/index.html",
  "league/soccerstreams/index.html",
  "league/mmastreams/index.html",
  "league/wnbastreams/index.html",
  "category/wwe-aew/index.html",
  "line/index.html",
  "assets/css/index.css",
  "assets/css/watch.css",
  "assets/external/f1.png",
  "assets/external/soccer.png",
  "img/icon.png",
  "img/logo.png",
  "img/meth.png",
  "favicon.ico",
  "favicon-16x16.png",
  "favicon-32x32.png",
  "apple-touch-icon.png",
  "android-chrome-192x192.png",
  "android-chrome-512x512.png",
  "site.webmanifest"
];
for (const file of requiredFiles) {
  if (!existsSync(path.join(dist, file))) fail(`missing required output: ${file}`);
}

// The old placeholder "zold" page was intentionally removed from the site.
if (existsSync(path.join(dist, "league", "zold")) || existsSync(path.join(dist, "league", "zold", "index.html"))) {
  fail("league/zold page must not be built (the zold page was removed)");
}

const cname = (await readFile(path.join(dist, "CNAME"), "utf8")).trim();
if (cname !== settings.domain) fail(`CNAME should contain ${settings.domain}, found "${cname}"`);

const robots = await readFile(path.join(dist, "robots.txt"), "utf8");
if (!robots.includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) fail("robots.txt does not reference the canonical sitemap URL");
if (!robots.includes("Disallow: /watch/")) fail("robots.txt should disallow /watch/");
if (!robots.includes("Disallow: /data/")) fail("robots.txt should disallow /data/");

// ---- sitemap validation --------------------------------------------------- //
const xml = await readFile(path.join(dist, "sitemap.xml"), "utf8");
if (!xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) fail("sitemap.xml is missing the XML declaration");
if (!xml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')) {
  fail("sitemap.xml has the wrong urlset namespace");
}
if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/u.test(xml)) fail("sitemap.xml contains forbidden XML 1.0 characters");

const urlEntries = [
  ...xml.matchAll(
    /<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>\s*<changefreq>([^<]+)<\/changefreq>\s*<\/url>/gu
  )
].map((match) => ({ loc: match[1], lastmod: match[2], changefreq: match[3] }));
if (urlEntries.length === 0) fail("sitemap.xml contains no valid <url> entries");
if (urlEntries.length !== (xml.match(/<url>/gu) || []).length) fail("sitemap.xml has a malformed <url> entry");

const seen = new Set();
const forbiddenPaths = [
  /^\/watch\//u,
  /^\/data\//u,
  /^\/404\.html$/u,
  /^\/league\/(?:mmastreams|wnbastreams|zold)\//u,
  /^\/line\//u,
  /^\/search\//u
];
for (const { loc, lastmod, changefreq } of urlEntries) {
  if (seen.has(loc)) fail(`duplicate URL in sitemap: ${loc}`);
  seen.add(loc);
  if (!loc.startsWith(`${ORIGIN}/`)) fail(`URL is not on the canonical origin: ${loc}`);
  if (/[?#]/u.test(loc)) fail(`URL contains a query string or fragment: ${loc}`);
  if (loc !== ORIGIN && !loc.endsWith("/")) fail(`URL is missing its trailing slash: ${loc}`);
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(lastmod)) fail(`sitemap URL has an invalid lastmod date: ${loc}`);
  if (!["daily", "weekly", "monthly"].includes(changefreq)) fail(`sitemap URL has an unexpected changefreq: ${loc}`);
  const locPath = loc.slice(ORIGIN.length) || "/";
  if (!/^\/[a-z0-9\-/.]*$/u.test(locPath)) fail(`URL path contains unsupported characters: ${loc}`);
  if (forbiddenPaths.some((pattern) => pattern.test(locPath))) fail(`non-indexable URL found in sitemap: ${loc}`);
  const outputFile = locPath === "/" ? "index.html" : path.join(locPath.slice(1), "index.html");
  if (!existsSync(path.join(dist, outputFile))) fail(`sitemap URL has no matching built page (${outputFile}): ${loc}`);
}

// Every league page + the category hub must be in the sitemap.
const sitemapPaths = new Set(urlEntries.map((entry) => entry.loc.slice(ORIGIN.length) || "/"));
for (const leagueSlug of [
  "nflstreams", "nbastreams", "wnbastreams11", "nhlstreams", "nhlstreams66", "mlbstreams", "mmastreams1",
  "boxingstreams", "cfbstreams", "f1streams", "ncaab", "wwestreams", "tna", "aew", "soccerstreams"
]) {
  if (!sitemapPaths.has(`/league/${leagueSlug}/`)) fail(`sitemap is missing canonical league page: /league/${leagueSlug}/`);
}
if (!sitemapPaths.has("/category/wwe-aew/")) fail("sitemap is missing /category/wwe-aew/");
if (!sitemapPaths.has("/")) fail("sitemap is missing the home page");

// Static match pages vs. the built manifest must agree with the sitemap.
const matchesJson = JSON.parse(await readFile(path.join(dist, "data", "matches.json"), "utf8"));
const builtJson = JSON.parse(await readFile(path.join(dist, "data", "built-matches.json"), "utf8"));
if (!Array.isArray(matchesJson.matches)) fail("data/matches.json is missing the matches array");
if (!Array.isArray(builtJson.paths)) fail("data/built-matches.json is missing the paths array");
const sitemapMatchPaths = urlEntries.map((entry) => entry.loc.slice(ORIGIN.length)).filter((p) => p.startsWith("/stream/"));
if (sitemapMatchPaths.length !== builtJson.paths.length) {
  fail(`sitemap has ${sitemapMatchPaths.length} match URLs but data/built-matches.json lists ${builtJson.paths.length}`);
}
for (const matchPath of builtJson.paths) {
  if (!sitemapPaths.has(matchPath)) fail(`built match is missing from sitemap: ${matchPath}`);
  const file = path.join(dist, matchPath.slice(1), "index.html");
  if (!existsSync(file)) fail(`built match page is missing: ${file}`);
}

// ---- redirect pages -------------------------------------------------------- //
const redirectChecks = [
  ["league/mmastreams/index.html", "/league/mmastreams1/"],
  ["league/wnbastreams/index.html", "/league/wnbastreams11/"],
  ["line/index.html", "/"]
];
for (const [file, target] of redirectChecks) {
  const html = await readFile(path.join(dist, file), "utf8");
  if (!html.includes(target) || !/http-equiv="refresh"/iu.test(html)) fail(`redirect ${file} does not point to ${target}`);
}

// ---- no ads / tracking pixels / Cloudflare rocket loader in the output ----- //
async function htmlFiles(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await htmlFiles(full)));
    else if (entry.name.endsWith(".html")) found.push(full);
  }
  return found;
}

const pages = await htmlFiles(dist);
const banned = [
  ["old inline ad blob", /ZpQw9XkLmN8c3vR3/u],
  ["Cloudflare rocket loader", /rocket-loader|__cfRLUnblockHandlers|data-cf-settings/iu],
  ["Cloudflare insights beacon", /cloudflareinsights/iu]
];
// Required third-party scripts (site.settings-like hardcoded snippets in SiteScripts.astro):
//  - Histats tracking must be on every rendered page (including the homepage).
//  - Adcash pop-under (aclib) must be on every rendered page EXCEPT the homepage.
const histatsMarkers = [
  "Histats.start",
  "1,5068826,4,0,0,0,00010000",
  "//s10.histats.com/js15_as.js",
  "//sstatic1.histats.com/0.gif?5068826&101"
];
const popunderMarkers = [
  'id="aclib"',
  "//acscdn.com/script/aclib.js",
  "aclib.runPop",
  "zoneId: '12576358'"
];
let oversized = 0;
let histatsPages = 0;
let popunderPages = 0;
let homepageHasPopunder = false;
const currentYear = new Date().getFullYear();
for (const file of pages) {
  const html = await readFile(file, "utf8");
  const rel = path.relative(dist, file).replace(/\\/gu, "/");
  for (const [label, pattern] of banned) {
    if (pattern.test(html)) fail(`forbidden code found (${label}) in ${rel}`);
  }
  const isRedirect = /http-equiv="refresh"/iu.test(html) && !/<header/u.test(html);
  if (!isRedirect) {
    const copyMatch = html.match(/&copy;\s*(\d{4})/u);
    if (!copyMatch) fail(`missing footer copyright year in ${rel}`);
    if (Number(copyMatch[1]) !== currentYear) {
      fail(`stale footer copyright year ${copyMatch[1]} in ${rel} (expected ${currentYear})`);
    }

    // Histats on every rendered page
    for (const marker of histatsMarkers) {
      if (!html.includes(marker)) fail(`Histats snippet incomplete/missing in ${rel} (missing: ${marker})`);
    }
    histatsPages += 1;

    // Adcash pop-under everywhere except the homepage
    if (rel === "index.html") {
      if (/aclib|acscdn|runPop|12576358/u.test(html)) {
        homepageHasPopunder = true;
        fail("Adcash pop-under (aclib) must NOT be present on the homepage (index.html)");
      }
    } else {
      for (const marker of popunderMarkers) {
        if (!html.includes(marker)) fail(`Adcash pop-under snippet missing in ${rel} (missing: ${marker})`);
      }
      popunderPages += 1;
    }
  }
  if (rel.startsWith("stream/") && html.length > 200_000) oversized += 1;
}
if (homepageHasPopunder) fail("pop-under leaked into the homepage");
if (existsSync(path.join(dist, "_astro"))) {
  for (const name of await readdir(path.join(dist, "_astro"))) {
    if (!name.endsWith(".js")) continue;
    const text = await readFile(path.join(dist, "_astro", name), "utf8");
    for (const [label, pattern] of banned) {
      if (pattern.test(text)) fail(`forbidden code found (${label}) in _astro/${name}`);
    }
  }
}

console.log(
  `[postbuild] OK — ${urlEntries.length} sitemap URLs validated (${sitemapMatchPaths.length} match pages, 15 league pages), ` +
    `${pages.length} HTML pages checked, footer year ${currentYear} on every page, redirects OK, ` +
    `Histats on ${histatsPages} pages, Adcash pop-under on ${popunderPages} pages (not on homepage), ` +
    `no old ad blob / Cloudflare rocket-loader in build, CNAME ${cname}, origin ${ORIGIN}.`
);
if (oversized) console.warn(`[postbuild] warning: ${oversized} match pages are larger than 200 KB`);
