/**
 * Shared league-card renderer used by Astro at build time and by the browser
 * refresh script. It reproduces the original MethStreams card markup exactly:
 *
 *   <h2>Saturday, August 16, 2025</h2>
 *   <a class="card" href="...">
 *     <div class="card-left">
 *       <img src="..." alt="logo">
 *       <div class="card-content">
 *         <div class="card-title">Title</div>
 *         <div class="card-subtitle">
 *           Start time: 3:30 PM ET
 *         </div>
 *       </div>
 *     </div>
 *   </a>
 */
import { dayLongET, escapeAttr, escapeHtml, etDayKey, timeWithZoneET } from "./format";
import { getLeague } from "./leagues";
import type { Match } from "./normalize";
import { matchPath } from "./slug";

export interface CardRenderOptions {
  /** Link resolver; defaults to the canonical static match page. */
  hrefFor?: (match: Match) => string;
}

export function renderCards(matches: Match[], options: CardRenderOptions = {}): string {
  const sorted = [...matches].sort((a, b) => a.startTime - b.startTime || a.title.localeCompare(b.title));
  const out: string[] = [];
  let currentDay = "";
  let cardIndex = 0;
  for (const match of sorted) {
    const day = etDayKey(match.startTime);
    if (day !== currentDay) {
      currentDay = day;
      out.push(`<h2>${escapeHtml(dayLongET(match.startTime))}</h2>`);
    }
    const league = getLeague(match.leagueSlug);
    const href = options.hrefFor ? options.hrefFor(match) : matchPath(match);
    // First cards stay eager (visible at once); later logos lazy-load below the fold.
    const imgAttrs = cardIndex < 2 ? "" : ' loading="lazy" decoding="async"';
    cardIndex += 1;
    out.push(
      `  <a class="card" href="${escapeAttr(href)}" data-match-id="${escapeAttr(match.id)}">
    <div class="card-left">
      <img src="${escapeAttr(league.logo)}" alt="logo"${imgAttrs}>
      <div class="card-content">
        <div class="card-title">${escapeHtml(match.title)}</div>
        <div class="card-subtitle">
          Start time: ${escapeHtml(timeWithZoneET(match.startTime))}
        </div>
      </div>
    </div>
  </a>`
    );
  }
  return out.length ? out.join("\n") + "\n" : "";
}
