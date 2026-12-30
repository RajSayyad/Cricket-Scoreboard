import { useCallback, useEffect, useState } from "react";
import { TeamsAPI, MatchesAPI } from "../api";
import StandingsTable from "../components/StandingsTable";
import LiveMatchCard from "../components/LiveMatchCard";

export default function Scoreboard() {
  const [teams, setTeams] = useState([]);
  const [liveMatches, setLiveMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [standings, live] = await Promise.all([TeamsAPI.standings(), MatchesAPI.list({ status: "live" })]);
    setTeams(standings);
    const detailed = await Promise.all(live.map((m) => MatchesAPI.get(m.id)));
    setLiveMatches(detailed);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, [load]);

  return (
    <div className="app-shell">
      <main className="app-main" style={{ paddingTop: 32 }}>
        <div className="page-title" style={{ justifyContent: "center", textAlign: "center" }}>
          <div>
            <h1>🏏 Tournament Scoreboard</h1>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Loading...</div>
        ) : (
          <>
            {liveMatches.length > 0 && (
              <div className="section">
                <div className="live-grid">
                  {liveMatches.map((m) => (
                    <LiveMatchCard key={m.id} match={m} clickable={false} />
                  ))}
                </div>
              </div>
            )}
            {liveMatches.length === 0 && (
              <div className="section">
                <div className="empty-state">No match in progress right now.</div>
              </div>
            )}

            <div className="section">
              <div className="section-header">
                <h2>Points Table</h2>
              </div>
              <StandingsTable teams={teams} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
