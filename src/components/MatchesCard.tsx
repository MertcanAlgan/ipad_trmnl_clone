import type { Match } from "@/lib/football";
import { DAYS, MONTHS, daysUntil, parts, relativeDays } from "@/lib/date";

export function MatchesCard({ data, team }: { data: Match[] | null; team: string }) {
  return (
    <section className="box" aria-label={team}>
      <div className="bar"><h2>{team} · sıradaki iki maç</h2><span className="note">ESPN + fixtures.json</span></div>
      {!data ? (
        <div className="err">Fikstür şu an alınamadı.</div>
      ) : !data.length ? (
        <div className="err">Yaklaşan maç bulunamadı.</div>
      ) : (
        <div className="gs">
          {data.map((m, i) => {
            const at = new Date(m.date);
            const p = parts(at);
            return (
              <div className="m" key={m.date + m.home}>
                <div className={`top ${i === 0 ? "d4" : "d1"}`}><span>{m.competition}</span></div>
                <div className="body">
                  <div className="vs">{m.home} <span>–</span> {m.away}</div>
                  <div className="when">
                    <span className="num">{p.hour}:{p.minute}</span>
                    <b>{p.day} {MONTHS[p.month]} {DAYS[p.weekday]}</b>
                  </div>
                  <div className="cd">
                    {relativeDays(daysUntil(at))}
                    {m.venue ? ` · ${m.venue}` : ""}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
