import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { TeamsAPI, MatchesAPI } from "../../api";

export default function MatchesManager() {
  const [teams, setTeams] = useState([]);
  const [matches, setMatches] = useState([]);
  const [form, setForm] = useState({ stage: "group", overs_limit: 20, players_per_side: 11, team_a_id: "", team_b_id: "" });
  const [error, setError] = useState("");
  const [forcingId, setForcingId] = useState(null);
  const [forceForm, setForceForm] = useState({ result_type: "win", winner_id: "", result_note: "" });

  const load = () => {
    TeamsAPI.list().then(setTeams);
    MatchesAPI.list().then(setMatches);
  };

  useEffect(load, []);

  const createMatch = async (e) => {
    e.preventDefault();
    setError("");
    if (form.team_a_id === form.team_b_id) {
      setError("Pick two different teams");
      return;
    }
    try {
      await MatchesAPI.create(form);
      setForm({ ...form, team_a_id: "", team_b_id: "" });
      load();
    } catch (err) {
      setError(err.response?.data?.error || "Could not create match");
    }
  };

  const removeMatch = async (id) => {
    if (!confirm("Delete this match and its ball-by-ball data?")) return;
    await MatchesAPI.remove(id);
    load();
  };

  const openForce = (m) => {
    setForcingId(m.id);
    setForceForm({ result_type: "win", winner_id: m.team_a.id, result_note: "" });
  };

  const submitForce = async (e, m) => {
    e.preventDefault();
    setError("");
    try {
      await MatchesAPI.finish(m.id, {
        result_type: forceForm.result_type,
        winner_id: forceForm.result_type === "win" ? forceForm.winner_id : undefined,
        result_note: forceForm.result_note,
      });
      setForcingId(null);
      load();
    } catch (err) {
      setError(err.response?.data?.error || "Could not set the result");
    }
  };

  return (
    <div>
      {error && <div className="toast-error">{error}</div>}

      <div className="section">
        <div className="section-header">
          <h2>Schedule a Match</h2>
        </div>
        <form className="form-grid" onSubmit={createMatch}>
          <div className="field">
            <label>Overs per side</label>
            <input
              type="number"
              min={1}
              max={50}
              value={form.overs_limit}
              onChange={(e) => setForm({ ...form, overs_limit: Number(e.target.value) })}
            />
          </div>
          <div className="field">
            <label>Players per side</label>
            <input
              type="number"
              min={2}
              max={11}
              value={form.players_per_side}
              onChange={(e) => setForm({ ...form, players_per_side: Number(e.target.value) })}
            />
          </div>
          <div className="field">
            <label>Team A</label>
            <select required value={form.team_a_id} onChange={(e) => setForm({ ...form, team_a_id: e.target.value })}>
              <option value="">Select team</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Team B</label>
            <select required value={form.team_b_id} onChange={(e) => setForm({ ...form, team_b_id: e.target.value })}>
              <option value="">Select team</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <button className="btn primary" type="submit">
            Create Match
          </button>
        </form>
      </div>

      <div className="section">
        <div className="section-header">
          <h2>All Matches ({matches.length})</h2>
        </div>
        <div className="list">
          {matches.map((m) => (
            <div key={m.id}>
              <div className="list-row">
                <div className="main">
                  {m.team_a.name} <span className="vs">vs</span> {m.team_b.name}
                </div>
                <div className="meta">
                  <span className={`badge ${m.status}`}>{m.status}</span>
                  <span>{m.overs_limit} overs · {m.players_per_side} a side</span>
                  {m.status === "completed" && <span>{m.result_type === "tie" ? "Tied" : `${m.winner_name} won`}</span>}
                </div>
                <div className="actions">
                  <Link className="btn secondary small" to={`/matches/${m.id}`}>
                    {m.status === "scheduled" ? "Start / Toss" : m.status === "live" ? "Score Live" : "Scorecard"}
                  </Link>
                  {m.status !== "completed" && (
                    <button className="btn small" onClick={() => (forcingId === m.id ? setForcingId(null) : openForce(m))}>
                      {forcingId === m.id ? "Cancel" : "Force Result"}
                    </button>
                  )}
                  <button className="btn danger small" onClick={() => removeMatch(m.id)}>
                    Delete
                  </button>
                </div>
              </div>
              {forcingId === m.id && (
                <form className="inline-form" style={{ padding: "10px 14px", marginTop: 4 }} onSubmit={(e) => submitForce(e, m)}>
                  <select style={inputStyle} value={forceForm.result_type} onChange={(e) => setForceForm({ ...forceForm, result_type: e.target.value })}>
                    <option value="win">Win</option>
                    <option value="tie">Tie</option>
                    <option value="no_result">No Result</option>
                  </select>
                  {forceForm.result_type === "win" && (
                    <select style={inputStyle} value={forceForm.winner_id} onChange={(e) => setForceForm({ ...forceForm, winner_id: e.target.value })}>
                      <option value={m.team_a.id}>{m.team_a.name}</option>
                      <option value={m.team_b.id}>{m.team_b.name}</option>
                    </select>
                  )}
                  <input
                    placeholder="Note (optional, e.g. rain / walkover)"
                    style={{ ...inputStyle, minWidth: 220 }}
                    value={forceForm.result_note}
                    onChange={(e) => setForceForm({ ...forceForm, result_note: e.target.value })}
                  />
                  <button className="btn primary small" type="submit">
                    Confirm Result
                  </button>
                </form>
              )}
            </div>
          ))}
          {matches.length === 0 && <div className="empty-state">No matches scheduled yet.</div>}
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  background: "var(--panel)",
  border: "1px solid var(--border)",
  color: "var(--text)",
  padding: "7px 8px",
  borderRadius: 6,
  fontSize: 12,
};
