/**
 * Loads and validates site.settings.yml and builds the generated artifacts
 * (src/generated/site.json, public/CNAME, public/robots.txt).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const settingsFile = process.env.METHSTREAMS_SETTINGS_FILE || path.join(root, "site.settings.yml");

function fail(message) {
  console.error(`\n[settings] FAILED: ${message}`);
  process.exit(1);
}

export function loadSettings() {
  let raw;
  try {
    raw = readFileSync(settingsFile, "utf8");
  } catch (error) {
    fail(`cannot read ${settingsFile}: ${error.message}`);
  }
  let data;
  try {
    data = YAML.parse(raw) || {};
  } catch (error) {
    fail(`site.settings.yml is not valid YAML: ${error.message}`);
  }
  if (typeof data !== "object" || Array.isArray(data)) fail("site.settings.yml must be a mapping");

  let domain = String(data.domain ?? "").trim().toLowerCase();
  domain = domain.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  if (
    !domain ||
    domain.length > 253 ||
    !/^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(domain)
  ) {
    fail(`invalid "domain" in site.settings.yml: ${JSON.stringify(data.domain)}`);
  }

  const gaRaw = data.google_analytics_id == null ? "" : String(data.google_analytics_id).trim();
  if (gaRaw && !/^G-[A-Z0-9]{6,}$/i.test(gaRaw)) {
    fail(`invalid "google_analytics_id": ${JSON.stringify(data.google_analytics_id)}`);
  }

  return {
    domain,
    origin: `https://${domain}`,
    googleAnalyticsId: gaRaw.toUpperCase()
  };
}

export function buildArtifacts(settings) {
  const siteJson = {
    domain: settings.domain,
    origin: settings.origin,
    googleAnalyticsId: settings.googleAnalyticsId
  };
  const robots = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /watch/",
    "Disallow: /data/",
    "",
    `Sitemap: ${settings.origin}/sitemap.xml`,
    ""
  ].join("\n");
  return {
    "src/generated/site.json": JSON.stringify(siteJson, null, 2) + "\n",
    "public/CNAME": settings.domain + "\n",
    "public/robots.txt": robots
  };
}
