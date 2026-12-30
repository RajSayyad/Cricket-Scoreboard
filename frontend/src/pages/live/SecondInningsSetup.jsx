import { useEffect, useState } from "react";
import { PlayersAPI, MatchesAPI } from "../../api";

export default function SecondInningsSetup({ match, onUpdated }) {
  const battingTeam = match.team_a.id === match.current_batting_team_id ? match.team_a : match.team_b;
  const bowlingTeam = match.team_a.id === match.current_bowling_team_id ? match.team_a : match.team_b;
  const [battingPlayers, setBattingPlayers] = useState([]);
  const [bowlingPlayers, setBowlingPlayers] = useState([]);
  const [striker, setStriker] = useState("");
  const [nonStriker, setNonStriker] = useState("");
  const [bowler, setBowler] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    PlayersAPI.list(battingTeam.id).then(setBattingPlayers);
    PlayersAPI.list(bowlingTeam.id).then(setBowlingPlayers);
  }, [battingTeam.id, bowlingTeam.id]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (striker === nonStriker) {
      setError("Striker and non-striker must be different players");
      return;
    }
    try {
      const updated = await MatchesAPI.startSecondInnings(match.id, { striker_id: striker, non_striker_id: nonStriker, bowler_id: bowler });
      onUpdated(updated);
    } catch (err) {
      setError(err.response?.data?.error || "Could not start the second innings");
    }
  };

  return (
    <div className="section setup-card">
      <div className="section-header">
        <h2>Second Innings · Target {match.target}</h2>
      </div>
      {error && <div className="toast-error">{error}</div>}
      <p className="note">
        {battingTeam.name} need {match.target} to win &middot; {bowlingTeam.name} bowl
      </p>
      <form onSubmit={submit}>
        <div className="grid-2">
          <div className="field">
            <label>Opening Striker</label>
            <select required value={striker} onChange={(e) => setStriker(e.target.value)}>
              <option value="">Select batter</option>
              {battingPlayers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Opening Non-Striker</label>
            <select required value={nonStriker} onChange={(e) => setNonStriker(e.target.value)}>
              <option value="">Select batter</option>
              {battingPlayers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="field" style={{ marginTop: 12 }}>
          <label>Opening Bowler</label>
          <select required value={bowler} onChange={(e) => setBowler(e.target.value)}>
            <option value="">Select bowler</option>
            {bowlingPlayers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <button className="btn primary" type="submit" style={{ marginTop: 16, width: "100%" }}>
          Start Second Innings
        </button>
      </form>
    </div>
  );
}
