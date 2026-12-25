import type { GitHubData } from "@/lib/github";

const MONTHS_SHORT = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

const level = (n: number) => (n === 0 ? "" : n < 2 ? "d1" : n < 4 ? "d2" : n < 7 ? "d3" : "d4");

export function GitHubCard({ data, username }: { data: GitHubData | null; username: string }) {
  if (!data) {
    return (
      <section className="box" aria-label="GitHub aktivitesi">
        <div className="bar"><h2>GitHub aktivitesi</h2><span className="note">@{username}</span></div>
        <div className="err">GitHub verisi şu an alınamadı.</div>
      </section>
    );
  }

  return (
    <section className="box" aria-label="GitHub aktivitesi">
      <div className="bar">
        <h2>GitHub aktivitesi · son 1 yıl</h2>
        <span className="note">@{data.username}{data.source === "events" ? " · yalnızca son 90 gün" : ""}</span>
      </div>
      <div className="gh">
        <div>
          <div className="months">
            {Array.from({ length: Math.ceil(data.cells.length / 7) }, (_, w) => {
              const first = data.cells[w * 7];
              const prev = data.cells[(w - 1) * 7];
              const show = first && (!prev || first.date.slice(5, 7) !== prev.date.slice(5, 7)) && w < Math.ceil(data.cells.length / 7) - 2;
              return <span key={w}>{show ? MONTHS_SHORT[Number(first.date.slice(5, 7)) - 1] : ""}</span>;
            })}
          </div>
          <div className="heat">
            {data.cells.map((c) => (
              <i key={c.date} className={level(c.count)} title={`${c.date}: ${c.count} katkı`} />
            ))}
          </div>
          <div className="leg">Az <i /><i className="d1" /><i className="d2" /><i className="d3" /><i className="d4" /> Çok</div>
        </div>
        <div className="stats">
          <div className="stat"><div className="num">{data.total}</div><span>katkı · son 1 yıl</span></div>
          <div className="stat"><div className="num">{data.streak} gün</div><span>mevcut seri</span></div>
          <div className="stat"><div className="num">{data.longest} gün</div><span>en uzun seri</span></div>
        </div>
      </div>
      <div>
        {data.activity.map((a, i) => (
          <div className="cm" key={i}>
            <div><b>{a.repo}</b> · {a.text}</div>
            <span>{a.ago}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
