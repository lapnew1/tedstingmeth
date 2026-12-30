/**
 * Live fallback player (/watch/?id=<event-id>).
 *
 * Used for matches discovered from the live ReedStreams feed that do not have
 * a static /stream/<slug>/ page yet (late additions, reschedules or a delayed
 * build). The page is noindex and renders the exact same stream-page markup as
 * the static match pages. If the static page exists in this deployment the
 * visitor is sent there instead.
 */
import { fetchBuiltMatchPaths, fetchLiveMatches, fetchSnapshotMatches } from "../lib/client-data";
import { escapeAttr, escapeHtml, eventDateTimeET } from "../lib/format";
import { getLeague } from "../lib/leagues";
import type { Match } from "../lib/normalize";
import { matchPath } from "../lib/slug";
import { startPlayer } from "./player";

const CHATANGO_SCRIPT =
  '<script id="cid0020000321328116804" data-cfasync="false" async src="//st.chatango.com/js/gz/emb.js" style="width: 250px;height:100%px;">{"handle":"amethstream","arch":"js","styles":{"a":"C8C8C8","b":100,"c":"000000","d":"000000","k":"C8C8C8","l":"C8C8C8","m":"C8C8C8","p":"10","q":"C8C8C8","r":100,"t":0,"surl":0,"cnrs":"0.35","fwtickm":1}}<\/script>';

function renderMessage(root: HTMLElement, title: string, message: string): void {
  root.innerHTML = `
  <div class="match-title">
    <h1>${escapeHtml(title)}</h1>
  </div>
  <div class="player-container">
    <div id="videoPlayer" class="iframe-placeholder">
      <p class="player-note">${escapeHtml(message)}</p>
    </div>
  </div>
  <p style="text-align:center;"><a href="/">Back to Home</a></p>`;
}

/** innerHTML does not execute inserted <script> tags; re-create them so the chat embed loads. */
function activateScripts(root: HTMLElement): void {
  root.querySelectorAll("script").forEach((old) => {
    const fresh = document.createElement("script");
    for (const attr of Array.from(old.attributes)) fresh.setAttribute(attr.name, attr.value);
    fresh.textContent = old.textContent;
    old.replaceWith(fresh);
  });
}

function renderMatch(root: HTMLElement, match: Match): void {
  const league = getLeague(match.leagueSlug);
  document.title = `${match.title} | MethStreams | ${league.titleKey} Reddit`;
  const hasSources = match.sources.length > 0;
  root.innerHTML = `
<div class="match-title">
  <h1>${escapeHtml(match.title)}</h1>
</div>
<div class="event-info">
  <img src="${escapeAttr(league.logo)}" alt="${escapeAttr(league.name)}">
  <span>${escapeHtml(league.name)}</span> |
  ${escapeHtml(eventDateTimeET(match.startTime))}
</div>
<br><br>
<div style="float:left; padding: 40px 10px 0px 10px;">
${CHATANGO_SCRIPT}
</div>
<div class="player-container">
  <div class="link-selector" id="linkSelector"></div>
  <div id="videoPlayer" class="iframe-placeholder">${
    hasSources
      ? '<div class="spinner"></div><p>Loading stream...</p>'
      : '<p class="player-note">Stream links are not available yet. Please check again closer to the start time.</p>'
  }</div>
</div>
<center>
  <h3>Our old Discord server got banned. Please join the new Server:
    <a href="https://discord.gg/qMa9vEshk" target="_blank" rel="nofollow noopener" style="text-decoration:none;">Discord Server</a>
  </h3>
</center>
<div class="sharethis-inline-share-buttons"></div>
<div class="seo-box">
  <div class="seo-content">
    <p><strong>${escapeHtml(match.title)} Live Streams:</strong> Watch this ${escapeHtml(league.name)} showdown in full HD on <strong>MethStreams</strong>. If Link 1 isn't working, try another link or refresh the player.</p>
    <p>No fees, no hassle - just uninterrupted <strong>live sports streaming</strong>.</p>
    <p class="seo-meta">${escapeHtml(match.title)}: Stream it live now.</p>
  </div>
</div>`;
  activateScripts(root);
  startPlayer(match.sources);
}

export async function initWatchPage(): Promise<void> {
  const root = document.querySelector<HTMLElement>("[data-watch-root]");
  if (!root) return;

  const id = (new URLSearchParams(window.location.search).get("id") || "").trim();
  if (!id) {
    renderMessage(root, "No match selected", "Open a match from a league schedule to start watching.");
    return;
  }

  const [liveMatches, snapshotMatches, builtPaths] = await Promise.all([
    fetchLiveMatches().catch(() => [] as Match[]),
    fetchSnapshotMatches(),
    fetchBuiltMatchPaths()
  ]);

  let match = liveMatches.find((item) => item.id === id);
  if (!match) match = snapshotMatches.find((item) => item.id === id);

  if (!match) {
    renderMessage(
      root,
      "Match not found",
      "This match is no longer listed in the live schedule, or the feed could not be reached. Browse the league pages for live and upcoming events."
    );
    return;
  }

  // If a build has already created the permanent page, send the visitor there.
  const canonical = matchPath(match);
  if (builtPaths?.has(canonical)) {
    window.location.replace(canonical);
    return;
  }

  renderMatch(root, match);
}
