import styles from "./page.module.css";

export type TrendDay = { day: string; registrations: number; reviews: number; rating: number | null };
type Metric = "registrations" | "reviews" | "rating";
const dateLabel = (day: string) => new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", timeZone: "UTC",
}).format(new Date(day + "T00:00:00Z"));

export function Trend({ days, metric, label, total }: {
  days: TrendDay[]; metric: Metric; label: string; total: string;
}) {
  const ceiling = metric === "rating" ? 5 : Math.max(1, ...days.map(d => d[metric] ?? 0));

  const points = days.flatMap((d, index) => {
    const value = d[metric];
    if (value === null) return [];
    const x = 6 + index * 288 / Math.max(days.length - 1, 1);
    const y = 74 - value / ceiling * 65;
    const segment = (index === 0 || days[index - 1][metric] === null ? " M" : " L") + x + " " + y;
    return [{ day: d.day, x, y, value, segment }];
  });
  return <article className={styles.metric}>
    <h3>{label}</h3><strong>{total}</strong>
    {points.length ? <svg viewBox="0 0 300 82" role="img" aria-label={label + " by day, scale 0 to " + ceiling}>
      {[9, 41, 74].map(y => <line key={y} x1="3" x2="297" y1={y} y2={y} stroke="#50584c" strokeDasharray="2 4" />)}
      <path d={points.map(point => point.segment).join("")} fill="none" stroke="#d6dec1" strokeWidth="2" />
      {points.map(p => <circle key={p.day} cx={p.x} cy={p.y} r="2.2" fill="#d6dec1"><title>{dateLabel(p.day)} · {p.value}</title></circle>)}
    </svg> : <p className={styles.empty}>{days.length ? "No ratings in this period" : "Daily history pending"}</p>}
    {!!days.length && <div className={styles.axis}><span>{dateLabel(days[0].day)}</span><span>{dateLabel(days[days.length-1].day)}</span></div>}
  </article>;
}

