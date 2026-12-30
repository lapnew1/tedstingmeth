/**
 * League pages: live schedule refresh.
 *
 * The date-grouped cards are server-rendered at build time. While the tab is
 * visible this script re-fetches the ReedStreams feed every 45 seconds and
 * re-renders the same card markup, so newly added or rescheduled matches show
 * up without waiting for the next GitHub Pages build.
 *
 * Links: matches whose static /stream/<slug>/ page exists in this deployment
 * (listed in /data/built-matches.json) link to that page; anything newer links
 * to the live fallback player /watch/?id=<event-id>.
 */
import { fetchBuiltMatchPaths, fetchLiveMatches, matchHref } from "../lib/client-data";
import { sortMatches } from "../lib/normalize";
import { renderCards } from "../lib/render";

const REFRESH_MS = 45_000;

interface BoardState {
  root: HTMLElement;
  league: string;
  loading: boolean;
  lastAttemptAt: number;
  builtPaths: Set<string> | null | undefined;
}

async function refreshBoard(state: BoardState): Promise<void> {
  if (state.loading) return;
  state.loading = true;
  state.lastAttemptAt = Date.now();
  try {
    const builtPromise: Promise<Set<string> | null> =
      state.builtPaths !== undefined ? Promise.resolve(state.builtPaths) : fetchBuiltMatchPaths();
    const [matches, builtPaths] = await Promise.all([fetchLiveMatches(), builtPromise]);
    state.builtPaths = builtPaths;
    const leagueMatches = sortMatches(matches.filter((match) => match.leagueSlug === state.league));
    state.root.innerHTML = renderCards(leagueMatches, {
      hrefFor: (match) => matchHref(match, builtPaths)
    });
  } catch {
    // Feed unavailable: keep the last rendered schedule in place.
  } finally {
    state.loading = false;
  }
}

export function initSchedules(): void {
  const roots = Array.from(document.querySelectorAll<HTMLElement>("[data-schedule-root]"));
  if (!roots.length) return;

  const states: BoardState[] = roots.map((root) => ({
    root,
    league: root.dataset.league || "",
    loading: false,
    lastAttemptAt: Date.now(),
    builtPaths: undefined
  }));

  const maybeRefresh = (): void => {
    if (document.visibilityState !== "visible") return;
    const now = Date.now();
    for (const state of states) {
      if (now - state.lastAttemptAt >= REFRESH_MS) void refreshBoard(state);
    }
  };

  window.setInterval(maybeRefresh, 15_000);
  document.addEventListener("visibilitychange", maybeRefresh);
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSchedules, { once: true });
  } else {
    initSchedules();
  }
}
