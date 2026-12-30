/**
 * MethStreams match player.
 *
 * Keeps the original stream-page UI and behaviour:
 *   - #linkSelector shows the "Link-1 HD" buttons, #videoPlayer loads the iframe.
 *   - The first server starts loading as soon as the page opens (feed sources
 *     embedded at build time), and clicking a link swaps the iframe.
 *
 * What changed: instead of a manually pasted `allStreams` array, the full server
 * list is resolved on demand from ReedStreams `/api/stream/{source}/{id}`
 * (primary origin, then fallback origin, with the feed's embedUrl as fallback).
 */
import { safeHttpsUrl } from "../lib/format";
import { API } from "../lib/site";

export interface FeedSource {
  id: string;
  name: string;
  source: string;
  embedUrl: string;
  streamNo?: number;
  quality?: string;
}

interface RawStream {
  embedUrl?: string;
  url?: string;
  quality?: string;
  hd?: boolean;
  displayLabel?: string;
  sourceName?: string;
  language?: string;
  name?: string;
  referrerPolicy?: string;
}

interface ResolvedStream {
  url: string;
  quality: string;
  provider: string;
  referrerPolicy: string;
}

interface PlayerStream {
  value: string;
  quality: string;
  provider: string;
  referrerPolicy: string;
}

const DEFAULT_REFERRER_POLICY = "no-referrer-when-downgrade";
const REQUEST_TIMEOUT_MS = 9_000;

function text(value: unknown): string {
  return typeof value === "string" ? value.replace(/\s+/gu, " ").trim() : "";
}

async function fetchJson(url: string, timeoutMs = REQUEST_TIMEOUT_MS): Promise<unknown> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      mode: "cors",
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    window.clearTimeout(timer);
  }
}

function extractStreamList(data: unknown): RawStream[] {
  if (!data) return [];
  if (Array.isArray(data)) return data as RawStream[];
  if (typeof data !== "object") return [];
  const record = data as Record<string, unknown>;
  if (Array.isArray(record.streams) && record.streams.length) return record.streams as RawStream[];
  const list: RawStream[] = [];
  if (Array.isArray(record.mainStreams)) list.push(...(record.mainStreams as RawStream[]));
  if (Array.isArray(record.extraStreams)) list.push(...(record.extraStreams as RawStream[]));
  return list;
}

function toResolved(raw: RawStream): ResolvedStream | null {
  if (!raw || typeof raw !== "object") return null;
  const url = safeHttpsUrl(raw.embedUrl || raw.url);
  if (!url) return null;
  const quality = text(raw.quality) || (raw.hd ? "HD" : "");
  const provider = text(raw.displayLabel) || text(raw.sourceName) || text(raw.language) || text(raw.name);
  return {
    url,
    quality,
    provider,
    referrerPolicy: text(raw.referrerPolicy) || DEFAULT_REFERRER_POLICY
  };
}

async function fetchSourceStreams(source: FeedSource): Promise<ResolvedStream[]> {
  if (!source.source || !source.id) return [];
  for (const origin of [API.primaryOrigin, API.fallbackOrigin]) {
    try {
      const url = `${origin}${API.streamPath}/${encodeURIComponent(source.source)}/${encodeURIComponent(source.id)}`;
      const data = await fetchJson(url);
      const streams = extractStreamList(data)
        .map(toResolved)
        .filter((item): item is ResolvedStream => Boolean(item));
      if (streams.length) return streams;
    } catch {
      // Try the fallback origin, then fall through to the feed's embedUrl.
    }
  }
  const fallback = safeHttpsUrl(source.embedUrl);
  if (fallback) {
    return [
      {
        url: fallback,
        quality: source.quality || "",
        provider: source.name || "",
        referrerPolicy: DEFAULT_REFERRER_POLICY
      }
    ];
  }
  return [];
}

async function resolveStreams(sources: FeedSource[]): Promise<ResolvedStream[]> {
  const ordered = [...sources].sort((a, b) => (a.streamNo || 0) - (b.streamNo || 0));
  const groups = await Promise.all(ordered.map((source) => fetchSourceStreams(source)));
  const seen = new Set<string>();
  const streams: ResolvedStream[] = [];
  for (const group of groups) {
    for (const stream of group) {
      if (seen.has(stream.url)) continue;
      seen.add(stream.url);
      streams.push(stream);
    }
  }
  return streams;
}

/** Start the player for the current #linkSelector / #videoPlayer elements. */
export function startPlayer(sources: FeedSource[]): void {
  const selector = document.getElementById("linkSelector");
  const player = document.getElementById("videoPlayer");
  if (!selector || !player) return;
  if (player.dataset.playerReady === "true") return;
  player.dataset.playerReady = "true";

  const selectorEl = selector;
  const playerEl = player;
  const state = { streams: [] as PlayerStream[], activeIndex: 0, loaded: false };

  function createIframe(stream: PlayerStream): void {
    const iframe = document.createElement("iframe");
    iframe.loading = "lazy";
    iframe.width = "100%";
    iframe.height = "500";
    iframe.allowFullscreen = true;
    iframe.style.border = "none";
    iframe.style.borderRadius = "6px";
    iframe.referrerPolicy = (stream.referrerPolicy || DEFAULT_REFERRER_POLICY) as ReferrerPolicy;
    if (stream.provider) iframe.title = stream.provider;
    iframe.src = stream.value;

    playerEl.innerHTML = '<div class="spinner"></div><p>Loading stream... Please wait</p>';

    window.setTimeout(() => {
      playerEl.innerHTML = "";
      playerEl.appendChild(iframe);
    }, 1000);
  }

  function renderLinks(): void {
    selectorEl.innerHTML = "";
    state.streams.forEach((stream, i) => {
      const a = document.createElement("a");
      a.href = "#";
      a.textContent = `Link-${i + 1}${stream.quality ? ` ${stream.quality}` : ""}`;
      if (stream.provider) a.title = [stream.provider, stream.quality].filter(Boolean).join(" · ");
      if (i === state.activeIndex) a.classList.add("active");
      a.addEventListener("click", (event) => {
        event.preventDefault();
        state.activeIndex = i;
        renderLinks();
        createIframe(stream);
      });
      selectorEl.appendChild(a);
    });
  }

  function loadFirst(stream: PlayerStream): void {
    state.activeIndex = 0;
    renderLinks();
    if (!state.loaded) {
      state.loaded = true;
      createIframe(stream);
    }
  }

  // 1) Initial servers from the build-time feed (instant playback, like before).
  const initial: PlayerStream[] = [...sources]
    .sort((a, b) => (a.streamNo || 0) - (b.streamNo || 0))
    .map((source) => ({
      value: safeHttpsUrl(source.embedUrl),
      quality: source.quality || "",
      provider: source.name || "",
      referrerPolicy: DEFAULT_REFERRER_POLICY
    }))
    .filter((stream) => Boolean(stream.value));

  if (initial.length) {
    state.streams = initial;
    loadFirst(initial[0]);
  } else {
    playerEl.innerHTML = '<p class="player-note">Stream links are not available yet. Please check again closer to the start time.</p>';
  }

  // 2) Resolve every video server from ReedStreams and refresh the link buttons.
  void (async () => {
    try {
      const resolved = await resolveStreams(sources);
      if (!resolved.length) return;
      const list: PlayerStream[] = resolved.map((stream) => ({
        value: stream.url,
        quality: stream.quality,
        provider: stream.provider,
        referrerPolicy: stream.referrerPolicy
      }));
      if (!state.loaded) {
        state.streams = list;
        loadFirst(list[0]);
        return;
      }
      const current = state.streams[state.activeIndex];
      const found = current ? list.findIndex((stream) => stream.value === current.value) : -1;
      state.streams = list;
      state.activeIndex = found >= 0 ? found : 0;
      renderLinks();
    } catch {
      // Keep the feed-provided links if the stream resolver is unreachable.
    }
  })();
}

/** Reads the build-time match payload embedded in #match-data and starts the player. */
export function initStreamPlayers(): void {
  const node = document.getElementById("match-data");
  if (!node) return;
  try {
    const data = JSON.parse(node.textContent || "{}") as { sources?: FeedSource[] };
    startPlayer(Array.isArray(data.sources) ? data.sources : []);
  } catch {
    // Ignore malformed payloads; the page stays readable without the player.
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initStreamPlayers, { once: true });
  } else {
    initStreamPlayers();
  }
}
