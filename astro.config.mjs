// @ts-check
import { defineConfig } from "astro/config";
import { loadSettings } from "./scripts/lib/settings.mjs";

// Canonical origin is driven by site.settings.yml.
const settings = loadSettings();

// https://astro.build/config
export default defineConfig({
  site: settings.origin,
  trailingSlash: "always",
  output: "static",
  build: {
    format: "directory"
  },
  compressHTML: true,
  devToolbar: {
    enabled: false
  }
});
