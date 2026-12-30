import { useEffect, useState } from "react";
import { TeamsAPI, PlayersAPI } from "../../api";

const ROLES = ["batsman", "bowler", "all_rounder", "wicket_keeper"];

export default function PlayersManager() {
  const [teams, setTeams] = useState([]);
  const [teamId, setTeamId] = useState("");
  const [players, setPlayers] = useState([]);
  const [name, setName] = useState("");
  const [role, setRole] = useState("batsman");
  const [error, setError] = useState("");

  useEffect(() => {
    TeamsAPI.list().then((ts) => {
      setTeams(ts);
      if (ts.length && !teamId) setTeamId(String(ts[0].id));
    });
  }, []);

  const loadPlayers = (tid) => {
    if (!tid) return setPlayers([]);
    PlayersAPI.list(tid).then(setPlayers);
  };

  useEffect(() => {
    loadPlayers(teamId);
  }, [teamId]);

  const addPlayer = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await PlayersAPI.create({ name, role, team_id: teamId });
      setName("");
      loadPlayers(teamId);
    } catch (err) {
      setError(err.response?.data?.error || "Could not add player");
    }
  };

  const removePlayer = async (id) => {
    if (!confirm("Remove this player?")) return;
    await PlayersAPI.remove(id);
    loadPlayers(teamId);
  };

  const currentTeam = teams.find((t) => String(t.id) === String(teamId));

  return (
    <div>
      {error && <div className="toast-error">{error}</div>}

      <div className="section">
        <div className="section-header">
          <h2>Squad Manager</h2>
        </div>
        <div className="field" style={{ maxWidth: 320, marginBottom: 16 }}>
          <label>Team</label>
          <select value={teamId} onChange={(e) => setTeamId(e.target.value)}>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <form className="form-grid" onSubmit={addPlayer}>
          <div className="field">
            <label>Player Name</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label>Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>
          <button className="btn primary" type="submit" disabled={!teamId}>
            Add Player
          </button>
        </form>
      </div>

      <div className="section">
        <div className="section-header">
          <h2>
            {currentTeam ? currentTeam.name : "Squad"} ({players.length})
          </h2>
        </div>
        <div className="list">
          {players.map((p) => (
            <div className="list-row" key={p.id}>
              <div className="main">{p.name}</div>
              <div className="meta">
                <span className="pill">{p.role?.replace("_", " ")}</span>
                <span>Runs {p.runs} (SR {p.strike_rate})</span>
                <span>
                  Wkts {p.wickets} ({p.overs_bowled} ov, Econ {p.economy})
                </span>
              </div>
              <div className="actions">
                <button className="btn danger small" onClick={() => removePlayer(p.id)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
          {players.length === 0 && <div className="empty-state">No players in this squad yet.</div>}
        </div>
      </div>
    </div>
  );
}
