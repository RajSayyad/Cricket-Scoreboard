import { buildInningsCard } from "../../scorecardUtils";

export default function ScorecardView({ match, balls }) {
  const teamName = (teamId) => (teamId === match.team_a.id ? match.team_a.name : match.team_b.name);

  const innings = [1, 2]
    .filter((n) => (n === 1 ? match.innings1.team_id : match.innings2.team_id))
    .map((n) => ({ number: n, teamId: n === 1 ? match.innings1.team_id : match.innings2.team_id, card: buildInningsCard(balls, n) }));

  return (
    <div className="section">
      <div className="section-header">
        <h2>Full Scorecard</h2>
      </div>
      {innings.map((inn) => (
        <div key={inn.number} style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 14, color: "var(--accent-2)", marginBottom: 10 }}>
            {teamName(inn.teamId)} — Innings {inn.number}
          </h3>
          <table className="standings" style={{ marginBottom: 14 }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left" }}>Batter</th>
                <th>R</th>
                <th>B</th>
                <th>4s</th>
                <th>6s</th>
                <th>SR</th>
                <th style={{ textAlign: "left" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {inn.card.batters.map((b) => (
                <tr key={b.id}>
                  <td className="team-name">{b.name}</td>
                  <td style={{ fontWeight: 700 }}>{b.runs}</td>
                  <td>{b.balls}</td>
                  <td>{b.fours}</td>
                  <td>{b.sixes}</td>
                  <td>{b.balls ? ((b.runs / b.balls) * 100).toFixed(1) : "0.0"}</td>
                  <td style={{ textAlign: "left", color: "var(--muted)" }}>{b.out ? b.dismissal.replace("_", " ") : "not out"}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <table className="standings">
            <thead>
              <tr>
                <th style={{ textAlign: "left" }}>Bowler</th>
                <th>O</th>
                <th>R</th>
                <th>W</th>
                <th>Econ</th>
              </tr>
            </thead>
            <tbody>
              {inn.card.bowlers.map((b) => (
                <tr key={b.id}>
                  <td className="team-name">{b.name}</td>
                  <td>
                    {Math.floor(b.balls / 6)}.{b.balls % 6}
                  </td>
                  <td>{b.runs}</td>
                  <td style={{ fontWeight: 700 }}>{b.wickets}</td>
                  <td>{b.balls ? (b.runs / (b.balls / 6)).toFixed(2) : "0.00"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
