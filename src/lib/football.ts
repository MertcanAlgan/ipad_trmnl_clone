import manual from "../../data/fixtures.json";
import leagueFixtures from "../../data/league-fixtures.json";
import { config } from "./config";

export type Match = {
  date: string;
  home: string;
  away: string;
  competition: string;
  venue?: string;
};

type ManualFixture = Match;

type EspnCompetitor = { homeAway: "home" | "away"; team: { displayName: string } };
type EspnEvent = {
  date: string;
  league?: { name?: string };
  competitions: {
    venue?: { fullName?: string };
    competitors: EspnCompetitor[];
    status?: { type?: { completed?: boolean; state?: string } };
  }[];
};

// ESPN leagues Galatasaray can appear in. Missing or failing ones are skipped.
const LEAGUES = ["tur.1", "uefa.champions", "uefa.europa", "tur.cup"];

const COMPETITION_TR: Record<string, string> = {
  "Turkish Super Lig": "Süper Lig",
  "UEFA Champions League": "Şampiyonlar Ligi",
  "UEFA Europa League": "Avrupa Ligi",
  "Turkish Cup": "Türkiye Kupası",
};

async function fromEspn(league: string): Promise<Match[]> {
  const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/${league}/teams/${config.team.id}/schedule?fixture=true`;
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (ipad-panel)", Accept: "application/json" },
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`ESPN ${league} ${res.status}`);
  const data = (await res.json()) as { events?: EspnEvent[] };
  return (data.events ?? []).flatMap((e) => {
    const c = e.competitions?.[0];
    if (!c || c.status?.type?.completed) return [];
    const home = c.competitors.find((x) => x.homeAway === "home")?.team.displayName;
    const away = c.competitors.find((x) => x.homeAway === "away")?.team.displayName;
    if (!home || !away) return [];
    const name = e.league?.name ?? "";
    return [{ date: e.date, home, away, competition: COMPETITION_TR[name] ?? name, venue: c.venue?.fullName }];
  });
}

const opponent = (m: Match) => (m.home === config.team.name ? m.away : m.home).toLocaleLowerCase("tr");

// Saved copy of the confirmed fixtures, used only for a league ESPN doesn't answer for.
const SAVED = config.team.id === "432" ? (leagueFixtures as Record<string, Match[]>) : {};

async function leagueMatches(league: string): Promise<Match[]> {
  try {
    return await fromEspn(league);
  } catch (e) {
    console.error(e);
    return SAVED[league] ?? [];
  }
}

/** Next matches from ESPN plus data/fixtures.json, soonest first. */
export async function getNextMatches(count = 2): Promise<Match[]> {
  const league = (await Promise.all(LEAGUES.map(leagueMatches))).flat();
  const all = [...(manual as ManualFixture[]), ...league];

  const now = Date.now() - 2 * 3600e3; // keep a match on screen while it's being played
  const seen = new Set<string>();
  return all
    .filter((m) => Date.parse(m.date) > now)
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date))
    .filter((m) => {
      const key = m.date.slice(0, 10) + opponent(m);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, count);
}
