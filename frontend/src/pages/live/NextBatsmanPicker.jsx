import { useEffect, useState } from "react";
import { PlayersAPI, MatchesAPI } from "../../api";

export default function NextBatsmanPicker({ match, balls, onUpdated }) {
  const teamId = match.current_batting_team_id;
  const [players, setPlayers] = useState([]);
  const [choice, setChoice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    PlayersAPI.list(teamId).then(setPlayers);
  }, [teamId]);

  const dismissedIds = new Set(
    balls.filter((b) => b.innings_number === match.current_innings && b.is_wicket).map((b) => b.out_player_id)
  );
  const onCrease = new Set([match.current_striker_id, match.current_non_striker_id].filter(Boolean));
  const available = players.filter((p) => !dismissedIds.has(p.id) && !onCrease.has(p.id));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const updated = await MatchesAPI.setNextBatsman(match.id, choice);
      onUpdated(updated);
    } catch (err) {
      setError(err.response?.data?.error || "Could not set next batsman");
    }
  };

  return (
    <div className="wicket-box">
      <strong>Wicket! Send in the next batter</strong>
      {error && <div className="toast-error" style={{ marginTop: 10 }}>{error}</div>}
      <form className="inline-form" onSubmit={submit} style={{ marginTop: 10 }}>
        <select required value={choice} onChange={(e) => setChoice(e.target.value)}>
          <option value="">Select batter</option>
          {available.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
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
