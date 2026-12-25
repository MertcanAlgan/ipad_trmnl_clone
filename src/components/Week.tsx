"use client";

import { useEffect, useState } from "react";
import { DAYS, MONTHS, relativeDays } from "@/lib/date";

export function Week() {
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setToday(new Date());
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, []);

  if (!today) return <section className="box" aria-label="Bu hafta"><div className="bar"><h2>Bu hafta</h2></div></section>;

  const offset = (today.getDay() + 6) % 7;
  const days = Array.from({ length: 7 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset + i));
  const first = days[0];
  const last = days[6];
  const range = `${first.getDate()}${first.getMonth() !== last.getMonth() ? " " + MONTHS[first.getMonth()] : ""} – ${last.getDate()} ${MONTHS[last.getMonth()]}`;

  return (
    <section className="box" aria-label="Bu hafta">
      <div className="bar"><h2>Bu hafta</h2><span className="note">{range}</span></div>
      <div className="wk">
        {days.map((d, i) => {
          const k = i - offset;
          return (
            <div key={i} className={`wd${k === 0 ? " today" : k < 0 ? " past" : ""}`}>
              <span className="num">{d.getDate()}</span>
              <div><div className="n">{DAYS[d.getDay()]}</div><div className="p">{MONTHS[d.getMonth()]}</div></div>
              <span className="p">{relativeDays(k)}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
