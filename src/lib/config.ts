export const TZ = "Europe/Istanbul";

export const config = {
  github: {
    username: process.env.GITHUB_USERNAME ?? "MertcanAlgan",
    token: process.env.GITHUB_TOKEN || undefined,
  },
  weather: {
    city: process.env.WEATHER_CITY ?? "Ankara",
    lat: Number(process.env.WEATHER_LAT ?? 39.93),
    lon: Number(process.env.WEATHER_LON ?? 32.86),
  },
  team: {
    id: process.env.TEAM_ID ?? "432",
    name: process.env.TEAM_NAME ?? "Galatasaray",
  },
  refreshSeconds: Number(process.env.REFRESH_SECONDS ?? 300),
};
