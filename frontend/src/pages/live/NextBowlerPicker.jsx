import { useEffect, useState } from "react";
import { PlayersAPI, MatchesAPI } from "../../api";

export default function NextBowlerPicker({ match, balls, onUpdated }) {
  const teamId = match.current_bowling_team_id;
  const [players, setPlayers] = useState([]);
  const [choice, setChoice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    PlayersAPI.list(teamId).then(setPlayers);
  }, [teamId]);

  const inningsBalls = balls.filter((b) => b.innings_number === match.current_innings);
  const lastBowlerId = inningsBalls.length ? inningsBalls[inningsBalls.length - 1].bowler_id : null;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const updated = await MatchesAPI.setNextBowler(match.id, choice);
      onUpdated(updated);
    } catch (err) {
      setError(err.response?.data?.error || "Could not set next bowler");
    }
  };

  return (
    <div className="wicket-box" style={{ background: "rgba(59,158,255,0.08)", borderColor: "rgba(59,158,255,0.3)" }}>
      <strong>Over complete — pick the next bowler</strong>
      {error && <div className="toast-error" style={{ marginTop: 10 }}>{error}</div>}
      <form className="inline-form" onSubmit={submit} style={{ marginTop: 10 }}>
        <select required value={choice} onChange={(e) => setChoice(e.target.value)}>
          <option value="">Select bowler</option>
          {players.map((p) => (
            <option key={p.id} value={p.id} disabled={p.id === lastBowlerId}>
              {p.name} {p.id === lastBowlerId ? "(bowled last over)" : ""}
            </option>
          ))}
        </select>
        <button className="btn primary small" type="submit">
          Confirm
        </button>
      </form>
    </div>
  );
}
