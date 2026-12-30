import { useEffect, useState, useCallback } from "react";
import { TeamsAPI, MatchesAPI } from "../api";
import StandingsTable from "../components/StandingsTable";
import LiveMatchCard from "../components/LiveMatchCard";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const [teams, setTeams] = useState([]);
  const [liveMatches, setLiveMatches] = useState([]);
  const [recentMatches, setRecentMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [standings, live, completed] = await Promise.all([
      TeamsAPI.standings(),
      MatchesAPI.list({ status: "live" }),
      MatchesAPI.list({ status: "completed" }),
    ]);
    setTeams(standings);
    setRecentMatches(completed.slice(0, 8));

    const detailed = await Promise.all(live.map((m) => MatchesAPI.get(m.id)));
    setLiveMatches(detailed);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 6000);
    return () => clearInterval(interval);
  }, [load]);

  if (loading) return <div className="empty-state">Loading tournament data...</div>;

  return (
    <div>
      <div className="page-title">
        <div>
          <h1>Tournament Dashboard</h1>
          <p>Win = 2 pts · Tie / No Result = 1 pt · Loss = 0 pts · Ranked by Points, then Net Run Rate</p>
        </div>
        <Link to="/scoreboard" className="btn secondary small">
          Open Public Scoreboard ↗
        </Link>
      </div>

      <div className="section">
        <div className="section-header">
          <h2>
            <span className="badge live">Live</span> Matches In Progress
          </h2>
        </div>
        {liveMatches.length === 0 ? (
          <div className="empty-state">No matches live right now. Start one from the Manage page.</div>
        ) : (
          <div className="live-grid">
            {liveMatches.map((m) => (
              <LiveMatchCard key={m.id} match={m} />
            ))}
          </div>
        )}
      </div>

      <div className="section">
        <div className="section-header">
          <h2>Points Table</h2>
        </div>
        <StandingsTable teams={teams} />
      </div>

      <div className="section">
        <div className="section-header">
          <h2>Recent Results</h2>
        </div>
        <div className="list">
          {recentMatches.length === 0 && <div className="empty-state">No completed matches yet.</div>}
          {recentMatches.map((m) => (
            <Link to={`/matches/${m.id}`} className="list-row" key={m.id}>
              <div className="main">
                {m.team_a.short_name || m.team_a.name} {m.innings1.team_id === m.team_a.id ? `${m.innings1.runs}/${m.innings1.wickets}` : `${m.innings2.runs}/${m.innings2.wickets}`}
                <span className="vs">vs</span>
                {m.team_b.short_name || m.team_b.name} {m.innings1.team_id === m.team_b.id ? `${m.innings1.runs}/${m.innings1.wickets}` : `${m.innings2.runs}/${m.innings2.wickets}`}
              </div>
              <div className="meta">
                <span>{m.result_type === "tie" ? "Match tied" : `${m.winner_name} won`}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
