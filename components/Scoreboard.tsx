import type { TennisMatchData } from "../lib/tennisMathAdapter";
const Ball = () => <svg width="20" height="20" viewBox="0 0 22 22" role="img" aria-label="al servizio"><circle cx="11" cy="11" r="10" fill="#d7f23a" /><path d="M4 4Q11 11 4 18M18 4Q11 11 18 18" fill="none" stroke="#fff" strokeWidth="1.6" /></svg>;
export default function Scoreboard({ d }: { d: TennisMatchData }) {
  return <>
    <div className="card overflow-x-auto"><table className="w-full border-separate border-spacing-x-2 border-spacing-y-3 text-center text-2xl font-bold">
      <thead className="muted text-xs"><tr><th /><th /><th colSpan={d.sets.length || 1}>SET</th><th className="px-3">GAME</th><th>PUNTI</th></tr></thead>
      <tbody>{([0, 1] as const).map(p => <tr key={p}><th className="text-left text-lg">{d.players[p]}</th><td>{d.server === p && <Ball />}</td>
        {d.sets.length ? d.sets.map((s, i) => <td key={i} className="px-1">{s[p]}</td>) : <td>–</td>}<td className="px-3">{d.games[p]}</td><td className="points">{d.points[p]}</td></tr>)}</tbody></table></div>
    <div className="card"><h2 className="font-semibold">Ultimi punti</h2><ul>{d.lastPoints.map((x, i) => <li key={i} className="flex justify-between border-t border-white/10 py-3"><span>{x.label}</span><b>{x.score}</b></li>)}</ul></div>
  </>;
}
