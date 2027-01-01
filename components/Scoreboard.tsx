import type { TennisMatchData } from "../lib/tennisMathAdapter";

export default function Scoreboard({ d }: { d: TennisMatchData }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full border-separate border-spacing-x-2 border-spacing-y-3 text-center text-2xl font-bold">
        <thead className="muted text-xs">
          <tr>
            <th />
            <th />
            <th colSpan={d.sets.length || 1}>SET</th>
            <th className="px-3">PUNTI</th>
          </tr>
        </thead>
        <tbody>
          {([0, 1] as const).map((p) => (
            <tr key={p}>
              <th className="text-left text-lg">{d.players[p]}</th>
              <td>
                {d.server === p && (
                  <span className="serve-indicator" title="Al servizio" aria-label="Al servizio" />
                )}
              </td>
              {d.sets.length ? (
                d.sets.map((set, i) => <td key={i} className="px-1">{set[p]}</td>)
              ) : (
                <td>–</td>
              )}
              <td className="points">{d.points[p]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
