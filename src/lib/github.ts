import { config } from "./config";
import { parts, timeAgo } from "./date";

export type Activity = { repo: string; text: string; ago: string };
export type GitHubData = {
  username: string;
  weeks: number;
  cells: { date: string; count: number }[];
  total: number;
  streak: number;
  longest: number;
  source: "graphql" | "profile" | "events";
  yearTotal?: number;
  activity: Activity[];
};

const WEEKS = 53;

const headers = (): HeadersInit => ({
  Accept: "application/vnd.github+json",
  "User-Agent": "ipad-panel",
  ...(config.github.token ? { Authorization: `Bearer ${config.github.token}` } : {}),
});

type GhEvent = {
  type: string;
  created_at: string;
  repo: { name: string };
  payload: {
    ref?: string;
    ref_type?: string;
    action?: string;
    size?: number;
    commits?: { message: string }[];
    pull_request?: { title?: string };
  };
};

async function getEvents(): Promise<GhEvent[]> {
  const pages = await Promise.all(
    [1, 2, 3].map(async (page) => {
      const res = await fetch(
        `https://api.github.com/users/${config.github.username}/events/public?per_page=100&page=${page}`,
        { headers: headers(), next: { revalidate: 900 } },
      );
      if (!res.ok) {
        if (page === 1) throw new Error(`GitHub events ${res.status}`);
        return [];
      }
      return (await res.json()) as GhEvent[];
    }),
  );
  return pages.flat();
}

async function getCalendar(): Promise<Map<string, number>> {
  const to = new Date();
  const from = new Date(to.getTime() - 364 * 864e5); // GraphQL allows at most one year
  const query = `query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`;
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { ...headers(), "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { login: config.github.username, from: from.toISOString(), to: to.toISOString() } }),
    next: { revalidate: 900 },
  });
  if (!res.ok) throw new Error(`GitHub GraphQL ${res.status}`);
  const json = (await res.json()) as {
    data?: { user?: { contributionsCollection: { contributionCalendar: { weeks: { contributionDays: { date: string; contributionCount: number }[] }[] } } } };
  };
  const weeks = json.data?.user?.contributionsCollection.contributionCalendar.weeks;
  if (!weeks) throw new Error("GitHub GraphQL: no data");
  return new Map(weeks.flatMap((w) => w.contributionDays.map((d) => [d.date, d.contributionCount] as const)));
}

/** Public profile contribution graph (includes private counts if enabled on the profile). No token needed. */
async function getProfileCalendar(): Promise<{ counts: Map<string, number>; total?: number }> {
  const res = await fetch(`https://github.com/users/${config.github.username}/contributions`, {
    headers: { "User-Agent": "Mozilla/5.0 (ipad-panel)" },
    next: { revalidate: 900 },
  });
  if (!res.ok) throw new Error(`GitHub profile ${res.status}`);
  const html = await res.text();

  const dateById = new Map<string, string>();
  const levelByDate = new Map<string, number>();
  for (const [td] of html.matchAll(/<td\b[^>]*data-date="[^"]+"[^>]*>/g)) {
    const date = /data-date="([^"]+)"/.exec(td)?.[1];
    const id = /\bid="([^"]+)"/.exec(td)?.[1];
    const level = Number(/data-level="(\d)"/.exec(td)?.[1] ?? 0);
    if (!date) continue;
    if (id) dateById.set(id, date);
    levelByDate.set(date, level);
  }
  if (!levelByDate.size) throw new Error("GitHub profile: calendar not found");

  const counts = new Map<string, number>();
  for (const m of html.matchAll(/<tool-tip\b[^>]*for="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const date = dateById.get(m[1]);
    if (!date) continue;
    const n = /^\s*([\d,]+)\s+contribution/.exec(m[2]);
    counts.set(date, n ? Number(n[1].replace(/,/g, "")) : 0);
  }
  // Fall back to the colour level if GitHub stops rendering tooltips.
  if (!counts.size) for (const [date, level] of levelByDate) counts.set(date, [0, 1, 3, 6, 9][level] ?? 0);

  const total = /([\d,]+)\s+contributions?\s+in the last year/.exec(html.replace(/\s+/g, " "))?.[1];
  return { counts, total: total ? Number(total.replace(/,/g, "")) : undefined };
}

function countsFromEvents(events: GhEvent[]) {
  const map = new Map<string, number>();
  for (const e of events) {
    const n = e.type === "PushEvent" ? e.payload.size ?? e.payload.commits?.length ?? 1 : 1;
    const key = parts(new Date(e.created_at)).key;
    map.set(key, (map.get(key) ?? 0) + n);
  }
  return map;
}

function describe(e: GhEvent): string | null {
  const branch = e.payload.ref?.replace("refs/heads/", "");
  switch (e.type) {
    case "PushEvent": {
      const msg = e.payload.commits?.at(-1)?.message.split("\n")[0];
      return msg ?? `${branch ?? "branch"} dalına push`;
    }
    case "PullRequestEvent":
      return `PR ${e.payload.action === "opened" ? "açtı" : e.payload.action === "closed" ? "kapattı" : e.payload.action}: ${e.payload.pull_request?.title ?? ""}`.trim();
    case "CreateEvent":
      return e.payload.ref_type === "repository" ? "Repo oluşturdu" : `${e.payload.ref_type} oluşturdu: ${e.payload.ref}`;
    case "ReleaseEvent":
      return "Release yayınladı";
    case "WatchEvent":
      return "Yıldızladı";
    default:
      return null;
  }
}

/** Monday-first grid of the last WEEKS weeks ending today (Istanbul). */
function buildCells(counts: Map<string, number>) {
  const today = parts(new Date());
  const todayUtc = Date.UTC(today.year, today.month, today.day);
  const mondayOffset = (today.weekday + 6) % 7;
  const start = todayUtc - ((WEEKS - 1) * 7 + mondayOffset) * 864e5;
  const cells: { date: string; count: number }[] = [];
  for (let t = start; t <= todayUtc; t += 864e5) {
    const date = new Date(t).toISOString().slice(0, 10);
    cells.push({ date, count: counts.get(date) ?? 0 });
  }
  return cells;
}

function streaks(cells: { count: number }[]) {
  let longest = 0;
  let run = 0;
  for (const c of cells) {
    run = c.count ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let streak = 0;
  let i = cells.length - 1;
  if (i >= 0 && !cells[i].count) i--; // today may simply not have commits yet
  for (; i >= 0 && cells[i].count; i--) streak++;
  return { streak, longest };
}

export async function getGitHub(): Promise<GitHubData> {
  const [eventsResult, calendarResult, profileResult] = await Promise.allSettled([
    getEvents(),
    config.github.token ? getCalendar() : Promise.reject(new Error("no token")),
    getProfileCalendar(),
  ]);
  const events = eventsResult.status === "fulfilled" ? eventsResult.value : [];

  let source: GitHubData["source"];
  let counts: Map<string, number>;
  let yearTotal: number | undefined;
  if (calendarResult.status === "fulfilled") {
    source = "graphql";
    counts = calendarResult.value;
  } else if (profileResult.status === "fulfilled") {
    source = "profile";
    counts = profileResult.value.counts;
    yearTotal = profileResult.value.total;
  } else if (eventsResult.status === "fulfilled") {
    source = "events";
    counts = countsFromEvents(events);
  } else {
    throw profileResult.reason;
  }

  const cells = buildCells(counts);
  const owner = `${config.github.username}/`;

  const activity = events
    .map((e) => ({ e, text: describe(e) }))
    .filter((x): x is { e: GhEvent; text: string } => !!x.text)
    .slice(0, 3)
    .map(({ e, text }) => ({
      repo: e.repo.name.startsWith(owner) ? e.repo.name.slice(owner.length) : e.repo.name,
      text,
      ago: timeAgo(new Date(e.created_at)),
    }));

  return {
    username: config.github.username,
    weeks: WEEKS,
    cells,
    total: yearTotal ?? cells.reduce((s, c) => s + c.count, 0),
    ...streaks(cells),
    source,
    yearTotal,
    activity,
  };
}
