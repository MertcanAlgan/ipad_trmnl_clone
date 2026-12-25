import type { HomeReading } from "@/lib/home";
import { parts } from "@/lib/date";

export function HomeTemp({ data }: { data: HomeReading | null }) {
  if (!data) return null;
  const at = parts(new Date(data.at));
  return (
    <div className="home">
      <div className="num">{Math.round(data.temp)}°</div>
      <div>
        <b>Ev{data.humidity !== undefined ? ` · %${Math.round(data.humidity)} nem` : ""}</b>
        <span>ölçüm {at.hour}:{at.minute}</span>
      </div>
    </div>
  );
}
