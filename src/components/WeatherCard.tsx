import type { Weather } from "@/lib/weather";
import { DAYS_SHORT } from "@/lib/date";
import { WeatherIcon } from "./WeatherIcon";

export function WeatherCard({ data, city }: { data: Weather | null; city: string }) {
  return (
    <section className="box" aria-label="Hava durumu">
      <div className="bar"><h2>Hava durumu · {city}</h2><span className="note">{data?.source ?? ""}</span></div>
      {!data ? (
        <div className="err">Hava durumu şu an alınamadı.</div>
      ) : (
        <WeatherBody data={data} />
      )}
    </section>
  );
}

function WeatherBody({ data }: { data: Weather }) {
  const lo = Math.min(...data.days.map((d) => d.min));
  const hi = Math.max(...data.days.map((d) => d.max));
  const span = Math.max(hi - lo, 1);
  const { current } = data;

  return (
    <div className="wx">
      <div className="now-w">
        <WeatherIcon icon={current.icon} />
        <div className="big">{current.temp}°</div>
        <div style={{ fontWeight: 600 }}>{current.label}</div>
        <div className="note">Hissedilen {current.feels}° · Rüzgâr {current.wind} km/s</div>
      </div>
      <div className="days">
        {data.days.map((d, i) => {
          // "YYYY-MM-DD" at noon UTC gives the right weekday everywhere
          const wd = new Date(`${d.date}T12:00:00Z`).getUTCDay();
          return (
            <div key={d.date} className={`dw${i === 0 ? " today" : ""}`}>
              <b>{i === 0 ? "Bugün" : DAYS_SHORT[wd]}</b>
              <WeatherIcon icon={d.icon} />
              <div className="rng">
                <i style={{ top: `${((hi - d.max) / span) * 100}%`, height: `${((d.max - d.min) / span) * 100}%` }} />
              </div>
              <div className="hl">{d.max}°<small>{d.min}°</small></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
