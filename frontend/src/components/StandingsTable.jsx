export default function StandingsTable({ teams }) {
  return (
    <table className="standings">
      <thead>
        <tr>
          <th>#</th>
          <th style={{ textAlign: "left" }}>Team</th>
          <th>P</th>
          <th>W</th>
          <th>L</th>
          <th>T</th>
          <th>NR</th>
          <th>Pts</th>
          <th>NRR</th>
        </tr>
      </thead>
      <tbody>
        {teams.map((t, i) => (
          <tr key={t.id} className={i === 0 ? "rank-1" : ""} style={t.eliminated ? { opacity: 0.55 } : undefined}>
            <td>
              <span className="rank-pill">{i + 1}</span>
            </td>
            <td className="team-name">
              {t.name}
              {t.eliminated && (
                <span className="pill eliminated" style={{ marginLeft: 8 }}>
                  Eliminated
                </span>
              )}
            </td>
            <td>{t.matches_played}</td>
            <td>{t.wins}</td>
            <td>{t.losses}</td>
            <td>{t.ties}</td>
            <td>{t.no_results}</td>
            <td style={{ fontWeight: 700 }}>{t.points}</td>
            <td>{t.net_run_rate > 0 ? `+${t.net_run_rate.toFixed(3)}` : t.net_run_rate.toFixed(3)}</td>
          </tr>
        ))}
        {teams.length === 0 && (
          <tr>
            <td colSpan={9} className="empty-state">
              No teams yet
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
