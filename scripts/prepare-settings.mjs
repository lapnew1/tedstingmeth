#!/usr/bin/env node
/**
 * settings:sync / settings:check
 * Validates site.settings.yml and regenerates src/generated/site.json,
 * public/CNAME and public/robots.txt.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { buildArtifacts, loadSettings, root } from "./lib/settings.mjs";

const settings = loadSettings();
const artifacts = buildArtifacts(settings);
const check = process.argv.includes("--check");

let stale = 0;
for (const [rel, content] of Object.entries(artifacts)) {
  const file = path.join(root, rel);
  if (check) {
    if (!existsSync(file) || readFileSync(file, "utf8") !== content) {
      console.error(`[settings] stale generated file: ${rel} (run npm run settings:sync)`);
      stale += 1;
    }
    continue;
  }
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, content, "utf8");
}

if (check) {
  if (stale) process.exit(1);
  console.log(`[settings] OK — ${settings.origin}`);
} else {
  console.log(`[settings] synced — ${settings.origin}${settings.googleAnalyticsId ? " | GA " + settings.googleAnalyticsId : " | GA off"}`);
}
