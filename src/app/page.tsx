import { connection } from "next/server";
import { config } from "@/lib/config";
import { getWeather } from "@/lib/weather";
import { getNextMatches } from "@/lib/football";
import { getGitHub } from "@/lib/github";
import { getHomeReading } from "@/lib/home";
import { HomeTemp } from "@/components/HomeTemp";
import { Clock } from "@/components/Clock";
import { Week } from "@/components/Week";
import { WeatherCard } from "@/components/WeatherCard";
import { MatchesCard } from "@/components/MatchesCard";
import { GitHubCard } from "@/components/GitHubCard";
import { AutoRefresh } from "@/components/AutoRefresh";

const value = <T,>(r: PromiseSettledResult<T>) => {
  if (r.status === "fulfilled") return r.value;
  console.error(r.reason);
  return null;
};

export default async function Page() {
  await connection(); // render on each request; each fetch keeps its own cache window

  const [weather, matches, github] = await Promise.allSettled([getWeather(), getNextMatches(2), getGitHub()]);

  return (
    <div className="wrap">
      <Clock><HomeTemp data={getHomeReading()} /></Clock>
      <div className="grid">
        <Week />
        <div className="right">
          <WeatherCard data={value(weather)} city={config.weather.city} />
          <MatchesCard data={value(matches)} team={config.team.name} />
          <GitHubCard data={value(github)} username={config.github.username} />
        </div>
      </div>
      <AutoRefresh seconds={config.refreshSeconds} />
    </div>
  );
}
