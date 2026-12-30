/**
 * League pages configuration: titles, meta, articles, local card logos and
 * which ReedStreams events belong on each page. Layout/markup lives in the
 * Astro templates; this file only carries the content copied from the original
 * MethStreams league pages (plus the rebuilt F1 and Soccer pages).
 */

export type LeagueSlug =
  | "nflstreams"
  | "nbastreams"
  | "mlbstreams"
  | "wnbastreams11"
  | "mmastreams1"
  | "boxingstreams"
  | "cfbstreams"
  | "nhlstreams"
  | "nhlstreams66"
  | "ncaab"
  | "wwestreams"
  | "tna"
  | "aew"
  | "f1streams"
  | "soccerstreams";

export interface League {
  slug: LeagueSlug;
  /** League name shown in card/player alt text, event-info and SEO box. */
  name: string;
  /** Sport name used in stream-page meta descriptions. */
  sport: string;
  /** Keyword suffix for stream page titles, e.g. NFLStreams. */
  titleKey: string;
  title: string;
  metaDescription: string;
  keywords: string;
  h1: string;
  /** Local card logo (public path). */
  logo: string;
  /** Sidebar article HTML, identical to the original page (empty when the original had none). */
  article: string;
  /** League used for filtering match lists (nhlstreams66 shows nhlstreams matches). */
  matchLeague: LeagueSlug;
}

export const LEAGUES: League[] = [
  {
    slug: "nflstreams",
    name: "NFL",
    sport: "NFL",
    titleKey: "NFLStreams",
    title: "NFL Streams - Live NFL Games, HD Streaming Links - MethStreams",
    metaDescription: "Want better NFL streams links? MethStreams gives you the #1 live streams to watch NFLStreams reddit Live NFL for free here! Alternative to CrackStreams.",
    keywords: "MethStreams, NFL, Schedule, live streams",
    h1: "NFL Streams Schedule",
    logo: "/assets/external/901df2aac396.png",
    article: "<p>Are you looking forward to the NFL Games Live stream free online? Good news for NFL fans! You will be able to watch channels like NFL Network, ESPN, NBC, CBS, Fox, and their respective local TV Stations live streaming Online 24/7 for free!</p>\n<p>This up and running NFL regular-season events can be seen live on this website with no signing up required! Also you will be able to watch Superbowl, Playoffs, Pro Bowl and even the Pre-Season games online in HD and SD quality without signing up or paying a penny. Bookmark MethStreams to enjoy NFL streaming on your PC, Mac, mobile device, tablet, or smart TV.</p>   \n\n\n<h3>Excited for NFL Games Live Stream Free Online? Here’s the Good News!</h3>\n<p>NFL fans, get ready! You no longer have to worry about missing your favorite games. Whether it’s Monday Night Football on ESPN, Sunday Night Football on NBC, or the big matchups aired on CBS, FOX, and NFL Network, you can now stream them live online 24/7 — absolutely free. </p>\n<p>With easy access to major networks and local TV stations, you’ll be able to catch every touchdown, field goal, and thrilling play no matter where you are. Whether you’re on your phone, tablet, or desktop, these free live streams ensure you stay connected to the action all season long.\n\nSo, sit back, grab your snacks, and enjoy uninterrupted NFL coverage — without a cable subscription or expensive sports package. Game on!</p>\n   <h2>What can I watch here?</h2>\n   <p>\n    You can watch NFL streams. We cover the NFL Preseason, Season aswell as the Playoffs.\nLet's look at live NFL streaming. Want to watch your favorite team or player? Whenever it's the New England Patriots and Tom Brady or the Green Bay Packers and Aaron Rodgers, we have it all!\n\n    </p>\n    <h3>How can I watch Free Football Streams?</h3>\n    <p>On this page you can see a list of events. Everything is listed by date and time. Scroll down the page and choose what you want to see and click on the Watch Now button. A new page opens on your browser with a screen. Simply click the play icon in the middle of the screen, then wait a second or two for the video to load. After a minute a chat will also open and you can talk with other Football streams lovers or you can close the chat at any time. The screen can be maximized in the bottom right corner. Whatever device you watch on, whatever the size of the screen or wherever you are, we promise you great HD quality every time. And remember, you can click on the menu icon on the top right of the page and choose a category for more great live HD sport streams.</p>\n  \n  <h3>Stream on Apple devices?</h3>\n  <p>Everyone knows that Apple products tend to be a bit more strict when it comes to free streams, but we’re here to show you that this doesn’t have to be the case anymore. Android, Apple, Google, or any other device you have, is completely capable of streaming our live NFL streams.</p>\n  <p>The technology is there, the quality is there, and there is nothing holding you back from the content you deserve.</p>\n  <p>Why settle for less when you can have more?</p>\n  \n  <p><b>Disclaimer:</b> This site does not host NFL football videos. Streams are embedded from external sources and their legality is the responsibility of media file owners </p>",
    matchLeague: "nflstreams"
  },
  {
    slug: "nbastreams",
    name: "NBA",
    sport: "NBA",
    titleKey: "NBAStreams",
    title: "NBA Streams - Live NBA Games, HD Streaming Links - MethStreams",
    metaDescription: "Want better NBA streams links? MethStreams gives you the #1 live streams to watch NBAStreams reddit Live NBA for free here! Alternative to CrackStreams.",
    keywords: "MethStreams, NBA, Schedule, live streams",
    h1: "NBA Streams Schedule",
    logo: "/assets/external/7baee403ff71.png",
    article: "<h2><b>What can I watch here?</b></h2>\n<p>You can watch NBA streams. We cover the NBA Season aswell as the Playoffs.<br/>\n\nLet's look at live NBA streaming. Want to watch your favorite team or player? Whenever it's the Los Angeles Lakers and Lebron James or the Milwaukee Bucks and Giannis Antetokoumpo, we have it all! All our NBAstreams are using League Pass so you dont have to watch all the annoying commercials from TV!</p>\n<br/>\n<h2><b>How can I watch Free NBA Streams XYZ?</b></h2>\n<p>On this page you can see a list of events. Everything is listed by date and time. Scroll down the page and choose what you want to see and click on the Watch Now button. A new page opens on your browser with a screen. Simply click the play icon in the middle of the screen, then wait a second or two for the video to load. After a minute a chat will also open and you can talk with other NBA lovers or you can close the chat at any time. The screen can be maximized in the bottom right corner. Whatever device you watch on, whatever the size of the screen or wherever you are, we promise you great HD quality every time. And remember, you can click on the menu icon on the top right of the page and choose a category for more great live HD sport streams.</p>",
    matchLeague: "nbastreams"
  },
  {
    slug: "mlbstreams",
    name: "MLB",
    sport: "MLB",
    titleKey: "MLBStreams",
    title: "MLB Streams - Live MLB Games, HD Streaming Links - MethStreams",
    metaDescription: "Want better MLB streams links? MethStreams gives you the #1 live streams to watch MLBStreams reddit Live MLB for free here! Alternative to CrackStreams.",
    keywords: "MethStreams, MLB, Schedule, live streams",
    h1: "MLB Streams Schedule",
    logo: "/assets/external/340fbc139821.png",
    article: "<h2><b>What can I watch here?</b></h2>\n<p>You can watch MLB. We cover the MLB Season aswell as the Playoffs. The best site to watch MLB TV Pass!\nLet's look at live MLB games. Want to watch your favorite team or player? Whenever it's the Los Angeles Angels and Shohei Ohtani or the New York Yankees and Aaron Judge, we have it all! All our urls are using MLB Pass so you dont have to watch all the annoying commercials from TV!</p>\n\n<h2>How can I watch MLB XYZ?</h2>\n<p>On this page you can see a list of events. Everything is listed by date and time. Scroll down the page and choose what you want to see and click on the Watch Now button. A new page opens on your browser with a screen. Simply click the play icon in the middle of the screen, then wait a second or two for the video to load. After a minute a chat will also open and you can talk with other MLB lovers or you can close the chat at any time. The screen can be maximized in the bottom right corner. Whatever device you watch on, whatever the size of the screen or wherever you are, we promise you great HD quality every time. And remember, you can click on the menu icon on the top right of the page and choose a category for more great live HD sports.</p>",
    matchLeague: "mlbstreams"
  },
  {
    slug: "wnbastreams11",
    name: "WNBA",
    sport: "WNBA",
    titleKey: "WNBAStreams",
    title: "WNBA Streams - Live WNBA Games, HD Streaming Links - MethStreams",
    metaDescription: "Want better WNBA streams links? MethStreams gives you the #1 live streams to watch WNBAStreams reddit Live WNBA for free here! Alternative to CrackStreams.",
    keywords: "MethStreams, WNBA, Schedule, live streams",
    h1: "WNBA Streams Schedule",
    logo: "/assets/external/c5d7a478be95.png",
    article: "",
    matchLeague: "wnbastreams11"
  },
  {
    slug: "mmastreams1",
    name: "MMA",
    sport: "MMA",
    titleKey: "MMAStreams",
    title: "MMA Streams - Live MMA Fights, HD Streaming Links - MethStreams",
    metaDescription: "Want better MMA streams links? MethStreams gives you the #1 live streams to watch MMAStreams reddit Live MMA for free here! Alternative to CrackStreams.",
    keywords: "MethStreams, MMA, Schedule, live streams",
    h1: "MMA Streams Schedule",
    logo: "/assets/external/651101b21528.png",
    article: "<h2>Frequently Asked Questions (FAQ)</h2>\n<h2>How can I watch UFC live tonight?</h2>\n<p style=\"font-size:18px; \"> <b>Free Streaming</b> on MethStreams often provides live streams of UFC events, including major pay-per-view fights and Fight Night events. You can access these streams without any sign-up or account creation—just visit the site, find the UFC event, and start streaming.</p>\n\n<h2>What can I watch here?</h2>\n\n<p style=\"font-size:18px; \"> You can watch UFC stream and MMA. We cover all kind of cage fighting like Glory, SuperFight, One World MMA, Fight Pass and Fight Night and more. And of course we bring you all the UFC PPV.</p>\n<p style=\"font-size:18px; \">Let's look at live UFC streaming. If you like the heavyweights then don't miss Daniel Cormier or Stipe Miocic, and for Middleweights, look out for Robert Whittaker, Kelvin Gastelum and Yoel Romero. Most anticipated will be the Lightweight title with Khabib and Mcgregor going toe to toe and fist to fist. And on the Women's side Cyborg and Nunes are looking good. Whatever weight you are into from heavyweight to flyweight, or Men's titles to Women's we cover every single second. Check out the prelims and main cards, it's all here.</p>  \n\n<h2>How can I watch Free UFC Streams?</h2>\n  \n<p style=\"font-size:18px; \">On this page you can see a list of events. Everything is listed by date and time. Scroll down the page and choose what you want to see and click on the Watch Now button. A new page opens on your browser with a screen. Simply click the play icon in the middle of the screen, then wait a second or two for the video to load. After a minute a chat will also open and you can talk with other MMA lovers or you can close the chat at any time. The screen can be maximized in the bottom right corner. Whatever device you watch on, whatever the size of the screen or wherever you are, we promise you great HD quality every time. And remember, you can click on the menu icon on the top right of the page and choose a category for more great live HD sport streams.</p>",
    matchLeague: "mmastreams1"
  },
  {
    slug: "boxingstreams",
    name: "Boxing",
    sport: "Boxing",
    titleKey: "BoxingStreams",
    title: "Boxing Streams - Live Boxing Fights, HD Streaming Links - MethStreams",
    metaDescription: "Want better Boxing streams links? MethStreams gives you the #1 live streams to watch BoxingStreams reddit Live Boxing for free here! Alternative to CrackStreams.",
    keywords: "MethStreams, Boxing, Schedule, live streams",
    h1: "Boxing Streams Schedule",
    logo: "/assets/external/2546e42bf86c.png",
    article: "<h2><b>How can I watch Free Boxing Streams?</b></h2>\n<p>On this page you can see a list of events. Everything is listed by date and time. Scroll down the page and choose what you want to see and click on the Watch Now button. A new page opens on your browser with a screen. Simply click the play icon in the middle of the screen, then wait a second or two for the video to load. After a minute a chat will also open and you can talk with other Boxing lovers or you can close the chat at any time. The screen can be maximized in the bottom right corner. Whatever device you watch on, whatever the size of the screen or wherever you are, we promise you great HD quality every time. And remember, you can click on the menu icon on the top right of the page and choose a category for more great live HD sport streams.</p>",
    matchLeague: "boxingstreams"
  },
  {
    slug: "cfbstreams",
    name: "CFB",
    sport: "College Football",
    titleKey: "CFBStreams",
    title: "CFB Streams - Live College Football Games, HD Streaming Links - MethStreams",
    metaDescription: "Want better CFB streams links? MethStreams gives you the #1 live streams to watch CFBStreams reddit Live CFB for free here! Alternative to CrackStreams.",
    keywords: "MethStreams, CFB, College Football, Schedule, live streams",
    h1: "CFB Streams Schedule",
    logo: "/assets/external/a01740bb1d72.png",
    article: "<h2><b>What can I watch here?</b></h2>\n<p>You can watch CFB streams. We cover the College Football regular season, conference championships, bowl season and the College Football Playoff.<br/>\nLet's look at live College Football streaming. Want to watch your favorite team or player? Whenever it's the Alabama Crimson Tide and Georgia Bulldogs or the Ohio State Buckeyes and Michigan Wolverines, we have it all! From the SEC and Big Ten to the ACC, Big 12 and Pac-12, every ranked matchup, rivalry week showdown and playoff game is listed right here on MethStreams CFBStreams.</p>\n<br/>\n<h2><b>How can I watch Free College Football Streams?</b></h2>\n<p>On this page you can see a list of events. Everything is listed by date and time. Scroll down the page and choose what you want to see and click on the Watch Now button. A new page opens on your browser with a screen. Simply click the play icon in the middle of the screen, then wait a second or two for the video to load. After a minute a chat will also open and you can talk with other CFB lovers or you can close the chat at any time. The screen can be maximized in the bottom right corner. Whatever device you watch on, whatever the size of the screen or wherever you are, we promise you great HD quality every time. And remember, you can click on the menu icon on the top right of the page and choose a category for more great live HD sport streams.</p>\n\n<h2><b>Where can I watch College Football streams for free?</b></h2>\n<p>MethStreams gives you free access to College Football games every week of the season, including Thursday night, Friday night and Saturday matchups, plus the biggest bowl games and the College Football Playoff. You don't need to sign up or create an account — just visit this page, find the game you want to watch and start streaming in HD. Bookmark MethStreams to enjoy CFBStreams reddit on your PC, Mac, mobile device, tablet, or smart TV.</p>\n\n<h3>Stream on Apple devices?</h3>\n<p>Everyone knows that Apple products tend to be a bit more strict when it comes to free streams, but we’re here to show you that this doesn’t have to be the case anymore. Android, Apple, Google, or any other device you have, is completely capable of streaming our live CFB streams.</p>\n<p>The technology is there, the quality is there, and there is nothing holding you back from the content you deserve.</p>\n<p>Why settle for less when you can have more?</p>\n\n<p><b>Disclaimer:</b> This site does not host College Football videos. Streams are embedded from external sources and their legality is the responsibility of media file owners</p>",
    matchLeague: "cfbstreams"
  },
  {
    slug: "nhlstreams",
    name: "NHL",
    sport: "NHL",
    titleKey: "NHLStreams",
    title: "NHL Streams - Live NHL Games, HD Streaming Links - MethStreams",
    metaDescription: "Want better NHL streams links? MethStreams gives you the #1 live streams to watch NHLStreams reddit Live NHL for free here! Alternative to CrackStreams.",
    keywords: "MethStreams, NHL, Hockey, Schedule, live streams",
    h1: "NHL Streams Schedule",
    logo: "/assets/external/38b890543477.png",
    article: "<h2><b>What can I watch here?</b></h2>\n<p>You can watch NHL streams. We cover the NHL regular season, the Stanley Cup Playoffs and the Stanley Cup Final.<br/>\nLet's look at live NHL streaming. Want to watch your favorite team or player? Whenever it's the Edmonton Oilers and Connor McDavid or the Toronto Maple Leafs and Auston Matthews, we have it all! From the Boston Bruins, New York Rangers and Colorado Avalanche to the Vegas Golden Knights, Florida Panthers and Tampa Bay Lightning, every rivalry night, outdoor classic and playoff game is listed right here on MethStreams NHLStreams.</p>\n<br/>\n<h2><b>How can I watch Free NHL Streams?</b></h2>\n<p>On this page you can see a list of events. Everything is listed by date and time. Scroll down the page and choose what you want to see and click on the Watch Now button. A new page opens on your browser with a screen. Simply click the play icon in the middle of the screen, then wait a second or two for the video to load. After a minute a chat will also open and you can talk with other NHL lovers or you can close the chat at any time. The screen can be maximized in the bottom right corner. Whatever device you watch on, whatever the size of the screen or wherever you are, we promise you great HD quality every time. And remember, you can click on the menu icon on the top right of the page and choose a category for more great live HD sport streams.</p>\n\n<h2><b>Where can I watch NHL games for free?</b></h2>\n<p>MethStreams gives you free access to NHL games all season long, including opening night, Hockey Night in Canada matchups, the Winter Classic, the All-Star Game, the Stanley Cup Playoffs and the Stanley Cup Final. You don't need to sign up or create an account — just visit this page, find the game you want to watch and start streaming in HD. Bookmark MethStreams to enjoy NHLStreams reddit on your PC, Mac, mobile device, tablet, or smart TV.</p>\n\n<h3>Stream on Apple devices?</h3>\n<p>Everyone knows that Apple products tend to be a bit more strict when it comes to free streams, but we’re here to show you that this doesn’t have to be the case anymore. Android, Apple, Google, or any other device you have, is completely capable of streaming our live NHL streams.</p>\n<p>The technology is there, the quality is there, and there is nothing holding you back from the content you deserve.</p>\n<p>Why settle for less when you can have more?</p>\n\n<p><b>Disclaimer:</b> This site does not host NHL hockey videos. Streams are embedded from external sources and their legality is the responsibility of media file owners</p>",
    matchLeague: "nhlstreams"
  },
  {
    slug: "nhlstreams66",
    name: "NHL",
    sport: "NHL",
    titleKey: "NHLStreams",
    title: "NHL Streams - Live NHL Games, HD Streaming Links - MethStreams",
    metaDescription: "Want better NHL streams links? MethStreams gives you the #1 live streams to watch NHLStreams reddit Live NHL for free here! Alternative to CrackStreams.",
    keywords: "MethStreams, NHL, Hockey, Schedule, live streams",
    h1: "NHL Streams Schedule",
    logo: "/assets/external/38b890543477.png",
    article: "<h2><b>What can I watch here?</b></h2>\n<p>You can watch NHL streams. We cover the NHL regular season, the Stanley Cup Playoffs and the Stanley Cup Final.<br/>\nLet's look at live NHL streaming. Want to watch your favorite team or player? Whenever it's the Edmonton Oilers and Connor McDavid or the Toronto Maple Leafs and Auston Matthews, we have it all! From the Boston Bruins, New York Rangers and Colorado Avalanche to the Vegas Golden Knights, Florida Panthers and Tampa Bay Lightning, every rivalry night, outdoor classic and playoff game is listed right here on MethStreams NHLStreams.</p>\n<br/>\n<h2><b>How can I watch Free NHL Streams?</b></h2>\n<p>On this page you can see a list of events. Everything is listed by date and time. Scroll down the page and choose what you want to see and click on the Watch Now button. A new page opens on your browser with a screen. Simply click the play icon in the middle of the screen, then wait a second or two for the video to load. After a minute a chat will also open and you can talk with other NHL lovers or you can close the chat at any time. The screen can be maximized in the bottom right corner. Whatever device you watch on, whatever the size of the screen or wherever you are, we promise you great HD quality every time. And remember, you can click on the menu icon on the top right of the page and choose a category for more great live HD sport streams.</p>\n\n<h2><b>Where can I watch NHL games for free?</b></h2>\n<p>MethStreams gives you free access to NHL games all season long, including opening night, Hockey Night in Canada matchups, the Winter Classic, the All-Star Game, the Stanley Cup Playoffs and the Stanley Cup Final. You don't need to sign up or create an account — just visit this page, find the game you want to watch and start streaming in HD. Bookmark MethStreams to enjoy NHLStreams reddit on your PC, Mac, mobile device, tablet, or smart TV.</p>\n\n<h3>Stream on Apple devices?</h3>\n<p>Everyone knows that Apple products tend to be a bit more strict when it comes to free streams, but we’re here to show you that this doesn’t have to be the case anymore. Android, Apple, Google, or any other device you have, is completely capable of streaming our live NHL streams.</p>\n<p>The technology is there, the quality is there, and there is nothing holding you back from the content you deserve.</p>\n<p>Why settle for less when you can have more?</p>\n\n<p><b>Disclaimer:</b> This site does not host NHL hockey videos. Streams are embedded from external sources and their legality is the responsibility of media file owners</p>",
    matchLeague: "nhlstreams"
  },
  {
    slug: "ncaab",
    name: "NCAAB",
    sport: "College Basketball",
    titleKey: "NCAABStreams",
    title: "NCAAB Streams - Live College Basketball Games, HD Streaming Links - MethStreams",
    metaDescription: "Want better NCAAB streams links? MethStreams gives you the #1 live streams to watch NCAABStreams reddit Live NCAAB for free here! Alternative to CrackStreams.",
    keywords: "MethStreams, NCAAB, Schedule, live streams",
    h1: "NCAAB Streams Schedule",
    logo: "/assets/external/76db29b5db07.png",
    article: "",
    matchLeague: "ncaab"
  },
  {
    slug: "wwestreams",
    name: "WWE",
    sport: "WWE",
    titleKey: "WWEStreams",
    title: "WWE Streams - Live WWE Events, HD Streaming Links - MethStreams",
    metaDescription: "Want better WWE streams links? MethStreams gives you the #1 live streams to watch WWEStreams reddit Live WWE for free here! Alternative to CrackStreams.",
    keywords: "MethStreams, WWE, WWE/AEW, live streams",
    h1: "WWE Streams Schedule",
    logo: "/assets/external/647d49160237.png",
    article: "<h2><b>What can I watch here?</b></h2>\n<p>You can watch WWE stream and AEW. We cover all kind of cage fighting like WWE Raw, WWE Friday Night Smackdown, AEW Dynamite, AEW Rampage, AEW PPV, Wrestlemania, Money In The Bank, SummerSlam, Extreme Rules and more. And of course we bring you all the WWE PPV.<br/>\n</p>\n\n<h2><b>How can I watch Free WWE or AEW Streams?</b></h2>\n<p>On this page you can see a list of events. Everything is listed by date and time. Scroll down the page and choose what you want to see and click on the Watch Now button. A new page opens on your browser with a screen. Simply click the play icon in the middle of the screen, then wait a second or two for the video to load. After a minute a chat will also open and you can talk with other WWE/AEW lovers or you can close the chat at any time. The screen can be maximized in the bottom right corner. Whatever device you watch on, whatever the size of the screen or wherever you are, we promise you great HD quality every time. And remember, you can click on the menu icon on the top right of the page and choose a category for more great live HD sport streams.</p>",
    matchLeague: "wwestreams"
  },
  {
    slug: "tna",
    name: "TNA",
    sport: "TNA",
    titleKey: "TNAStreams",
    title: "TNA Streams - Live TNA Events, HD Streaming Links - MethStreams",
    metaDescription: "Want better TNA streams links? MethStreams gives you the #1 live streams to watch TNAStreams reddit Live TNA for free here! Alternative to CrackStreams.",
    keywords: "MethStreams, TNA, WWE/AEW, live streams",
    h1: "TNA Streams Schedule",
    logo: "/assets/external/b76a187a1a99.png",
    article: "",
    matchLeague: "tna"
  },
  {
    slug: "aew",
    name: "AEW",
    sport: "AEW",
    titleKey: "AEWStreams",
    title: "AEW Streams - Live AEW Events, HD Streaming Links - MethStreams",
    metaDescription: "Want better AEW streams links? MethStreams gives you the #1 live streams to watch AEWStreams reddit Live AEW for free here! Alternative to CrackStreams.",
    keywords: "MethStreams, AEW, WWE/AEW, live streams",
    h1: "AEW Streams Schedule",
    logo: "/assets/external/94682ddfd165.png",
    article: "",
    matchLeague: "aew"
  },
  {
    slug: "f1streams",
    name: "F1",
    sport: "F1",
    titleKey: "F1Streams",
    title: "F1 Streams - Live F1 Races, HD Streaming Links - MethStreams",
    metaDescription: "Want better F1 streams links? MethStreams gives you the #1 live streams to watch F1Streams reddit Live F1 for free here! Alternative to CrackStreams.",
    keywords: "MethStreams, F1, Formula 1, Schedule, live streams",
    h1: "F1 Streams Schedule",
    logo: "/assets/external/f1.png",
    article: "<h2><b>What can I watch here?</b></h2>\n<p>You can watch F1 streams. We cover the Formula 1 season, including practice sessions, qualifying, sprints and every Grand Prix race weekend.<br/>\nLet's look at live Formula 1 streaming. Want to watch your favorite team or driver? Whenever it's Max Verstappen and Red Bull Racing or Lewis Hamilton and Ferrari, we have it all! From the Monaco Grand Prix and Silverstone to Monza, Spa and the season finale in Abu Dhabi, every practice, qualifying session and race is listed right here on MethStreams F1Streams.</p>\n<br/>\n<h2><b>How can I watch Free F1 Streams?</b></h2>\n<p>On this page you can see a list of events. Everything is listed by date and time. Scroll down the page and choose what you want to see and click on the Watch Now button. A new page opens on your browser with a screen. Simply click the play icon in the middle of the screen, then wait a second or two for the video to load. After a minute a chat will also open and you can talk with other F1 lovers or you can close the chat at any time. The screen can be maximized in the bottom right corner. Whatever device you watch on, whatever the size of the screen or wherever you are, we promise you great HD quality every time. And remember, you can click on the menu icon on the top right of the page and choose a category for more great live HD sport streams.</p>\n\n<h2><b>Where can I watch Formula 1 races for free?</b></h2>\n<p>MethStreams gives you free access to Formula 1 race weekends all season long, including Friday practice, Saturday qualifying and the Grand Prix itself, plus sprint weekends and the F1 Sprint Shootout. You don't need to sign up or create an account — just visit this page, find the session you want to watch and start streaming in HD. Bookmark MethStreams to enjoy F1Streams reddit on your PC, Mac, mobile device, tablet, or smart TV.</p>\n\n<h3>Stream on Apple devices?</h3>\n<p>Everyone knows that Apple products tend to be a bit more strict when it comes to free streams, but we’re here to show you that this doesn’t have to be the case anymore. Android, Apple, Google, or any other device you have, is completely capable of streaming our live F1 streams.</p>\n<p>The technology is there, the quality is there, and there is nothing holding you back from the content you deserve.</p>\n<p>Why settle for less when you can have more?</p>\n\n<p><b>Disclaimer:</b> This site does not host Formula 1 videos. Streams are embedded from external sources and their legality is the responsibility of media file owners</p>",
    matchLeague: "f1streams"
  },
  {
    slug: "soccerstreams",
    name: "Soccer",
    sport: "Soccer",
    titleKey: "SoccerStreams",
    title: "Soccer Streams - Live Soccer Games, HD Streaming Links - MethStreams",
    metaDescription: "Want better Soccer streams links? MethStreams gives you the #1 live streams to watch SoccerStreams reddit Live Soccer for free here! Alternative to CrackStreams.",
    keywords: "MethStreams, Soccer, Football, Schedule, live streams",
    h1: "Soccer Streams Schedule",
    logo: "/assets/external/soccer.png",
    article: "<h2><b>What can I watch here?</b></h2>\n<p>You can watch Soccer streams. We cover the Premier League, La Liga, Serie A, Ligue 1, the Champions League, Europa League, MLS and the biggest international tournaments.<br/>\nLet's look at live football streaming. Want to watch your favorite team or player? Whenever it's Real Madrid and Kylian Mbappe or Manchester City and Erling Haaland, we have it all! From Arsenal, Liverpool and Barcelona to Bayern Munich, Inter Milan and Paris Saint-Germain, every derby, cup tie and European night is listed right here on MethStreams SoccerStreams.</p>\n<br/>\n<h2><b>How can I watch Free Soccer Streams?</b></h2>\n<p>On this page you can see a list of events. Everything is listed by date and time. Scroll down the page and choose what you want to see and click on the Watch Now button. A new page opens on your browser with a screen. Simply click the play icon in the middle of the screen, then wait a second or two for the video to load. After a minute a chat will also open and you can talk with other Soccer lovers or you can close the chat at any time. The screen can be maximized in the bottom right corner. Whatever device you watch on, whatever the size of the screen or wherever you are, we promise you great HD quality every time. And remember, you can click on the menu icon on the top right of the page and choose a category for more great live HD sport streams.</p>\n\n<h2><b>Where can I watch Soccer games for free?</b></h2>\n<p>MethStreams gives you free access to live football matches every week, including Premier League matchdays, El Clasico, the Milan derby, the Champions League knockout rounds and the World Cup. You don't need to sign up or create an account — just visit this page, find the match you want to watch and start streaming in HD. Bookmark MethStreams to enjoy SoccerStreams reddit on your PC, Mac, mobile device, tablet, or smart TV.</p>\n\n<h3>Stream on Apple devices?</h3>\n<p>Everyone knows that Apple products tend to be a bit more strict when it comes to free streams, but we’re here to show you that this doesn’t have to be the case anymore. Android, Apple, Google, or any other device you have, is completely capable of streaming our live Soccer streams.</p>\n<p>The technology is there, the quality is there, and there is nothing holding you back from the content you deserve.</p>\n<p>Why settle for less when you can have more?</p>\n\n<p><b>Disclaimer:</b> This site does not host Soccer videos. Streams are embedded from external sources and their legality is the responsibility of media file owners</p>",
    matchLeague: "soccerstreams"
  },
];

const LEAGUE_MAP = new Map<string, League>(LEAGUES.map((league) => [league.slug, league]));

/** Alias slugs that redirect to a canonical league page (noindex, not in sitemap). */
export const LEAGUE_ALIASES: Record<string, LeagueSlug> = {
  mmastreams: "mmastreams1",
  wnbastreams: "wnbastreams11"
};

export function getLeague(slug: string): League {
  const league = LEAGUE_MAP.get(slug);
  if (!league) throw new Error(`Unknown league: ${slug}`);
  return league;
}

export function isLeagueSlug(slug: string): slug is LeagueSlug {
  return LEAGUE_MAP.has(slug);
}
