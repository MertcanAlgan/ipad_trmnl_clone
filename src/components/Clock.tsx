"use client";

import { useEffect, useState } from "react";
import { DAYS, MONTHS } from "@/lib/date";

const two = (n: number) => String(n).padStart(2, "0");

export function Clock({ children }: { children?: React.ReactNode }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 10_000);
    return () => clearInterval(id);
  }, []);

  if (!now) {
    return (
      <header>
        <div><h1 className="day">&nbsp;</h1><div className="sub">&nbsp;</div></div>
        <div className="hr">{children}<div className="num time">--:--</div></div>
      </header>
    );
  }

  const start = new Date(now.getFullYear(), 0, 1);
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 864e5) + 1;
  const week = Math.ceil((dayOfYear + ((start.getDay() + 6) % 7)) / 7);

  return (
    <header>
      <div>
        <h1 className="day">{now.getDate()} {MONTHS[now.getMonth()]} {DAYS[now.getDay()]}</h1>
        <div className="sub">{week}. hafta · yılın {dayOfYear}. günü</div>
      </div>
      <div className="hr">
        {children}
        <div className="num time">{two(now.getHours())}:{two(now.getMinutes())}</div>
      </div>
    </header>
  );
}
