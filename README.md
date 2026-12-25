# iPad TRMNL Clone

A Next.js app that turns an old iPad into a [TRMNL](https://trmnl.com)-style, e-ink looking home dashboard.

TRMNL is an e-ink dashboard device that pulls a new screen from a server at regular intervals. This project brings the same idea to an iPad without extra hardware, a license or custom firmware: the iPad opens a full-screen web page, the server gathers the data, and the page refreshes itself every few minutes. The look mimics e-ink too: a paper-coloured background, black ink and dithered dot patterns for greys.

## What's on the panel

Everything lives on a single page and fits on one screen without scrolling.

| Section | Content | Source |
|---|---|---|
| Clock & date | Live clock, day, week number, day of the year | Device clock |
| This week | Monday–Sunday, today highlighted, past days dimmed | Device clock |
| Weather | Current conditions and a 7-day forecast with icons and temperature range bars | MGM (Turkish State Meteorological Service), Open-Meteo as fallback |
| Galatasaray | Next two matches: opponent, day, date, kick-off time, venue, days to go | ESPN fixtures + `data/fixtures.json` |
| GitHub | Contribution heatmap for the last year, total contributions, current and longest streak, recent activity | GitHub profile graph / GraphQL |

If a source can't be reached, only that section shows an "unavailable" message; the rest of the panel keeps working.

## Getting started

```bash
npm install
cp .env.example .env.local   # edit values if needed
npm run dev                  # http://localhost:3000
```

On the iPad, open `http://<mac-ip>:3000` on the same network, or deploy the project to Vercel.

### Environment variables

| Variable | Default | Description |
|---|---|---|
| `GITHUB_USERNAME` | `MertcanAlgan` | Used for the heatmap and recent activity |
| `GITHUB_TOKEN` | — | Optional. When set, contributions come from the GraphQL API |
| `WEATHER_CITY` / `WEATHER_DISTRICT` | `Ankara` / `Çankaya` | MGM station |
| `WEATHER_LAT` / `WEATHER_LON` | `39.93` / `32.86` | Location for the Open-Meteo fallback |
| `TEAM_ID` / `TEAM_NAME` | `432` / `Galatasaray` | ESPN team id |
| `HOME_TOKEN` | — | Optional. Secret for `POST /api/home`, which receives room temperature and humidity |
| `REFRESH_SECONDS` | `300` | How often the iPad reloads the data |

## Notes

- **GitHub:** For contributions to private repositories to count, turn on *Contribution settings → Private contributions* on your GitHub profile. Repository names stay hidden; only the counts are shown.
- **Fixtures:** ESPN covers Süper Lig and European matches. Add matches it doesn't list (such as the Süper Kupa) to `data/fixtures.json` by hand. If ESPN can't be reached, the confirmed fixtures saved in `data/league-fixtures.json` are shown instead.
- **Weather:** Uses MGM's unofficial endpoints. The top-right corner of the card shows which source is in use.
- **Room temperature:** A HomePod mini has a temperature and humidity sensor. A Shortcut can send it with `POST /api/home`, the header `Authorization: Bearer <HOME_TOKEN>` and the JSON `{"temp": "22,5 °C", "humidity": "%45"}`. The panel shows the last reading for up to 12 hours; a restart clears it.
- **Caching:** Weather is cached for 30 min, fixtures for 1 h, GitHub for 15 min. Run `rm -rf .next/cache` to refresh immediately.

## Setting up the iPad

1. Open the page in Safari → Share → **Add to Home Screen**. It then launches full screen.
2. Settings → Display & Brightness → Auto-Lock → **Never**.
3. Accessibility → **Guided Access** to lock the iPad to the app.
4. Since the panel stays on all the time, keep the iPad plugged in. If you can, use a smart plug to cut charging for a few hours a day.

## Tech

Next.js 16 (App Router, server components) · React 19 · TypeScript. No database and no extra packages; data is fetched on the server and kept in the `fetch` cache.

```
src/
  app/          page, layout, manifest, styles
  components/   Clock, Week, WeatherCard, MatchesCard, GitHubCard, AutoRefresh
  lib/          weather (MGM + Open-Meteo), football (ESPN), github, date helpers
data/
  fixtures.json         manually added matches
  league-fixtures.json  saved fixtures, used when ESPN is unreachable
```
