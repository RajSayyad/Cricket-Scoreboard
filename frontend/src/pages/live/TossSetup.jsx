import { useEffect, useState } from "react";
import { PlayersAPI, MatchesAPI } from "../../api";

export default function TossSetup({ match, onStarted }) {
  const [tossWinnerId, setTossWinnerId] = useState("");
  const [decision, setDecision] = useState("bat");
  const [battingPlayers, setBattingPlayers] = useState([]);
  const [bowlingPlayers, setBowlingPlayers] = useState([]);
  const [striker, setStriker] = useState("");
  const [nonStriker, setNonStriker] = useState("");
  const [bowler, setBowler] = useState("");
  const [error, setError] = useState("");

  const battingFirstTeamId = tossWinnerId
    ? decision === "bat"
      ? Number(tossWinnerId)
      : tossWinnerId == match.team_a.id
      ? match.team_b.id
      : match.team_a.id
    : null;
  const bowlingFirstTeamId = battingFirstTeamId
    ? battingFirstTeamId === match.team_a.id
      ? match.team_b.id
      : match.team_a.id
    : null;

  useEffect(() => {
    if (!battingFirstTeamId) return;
    PlayersAPI.list(battingFirstTeamId).then(setBattingPlayers);
    PlayersAPI.list(bowlingFirstTeamId).then(setBowlingPlayers);
    setStriker("");
    setNonStriker("");
    setBowler("");
  }, [battingFirstTeamId]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (striker === nonStriker) {
      setError("Striker and non-striker must be different players");
      return;
    }
    try {
      const updated = await MatchesAPI.start(match.id, {
        toss_winner_id: tossWinnerId,
        toss_decision: decision,
        striker_id: striker,
        non_striker_id: nonStriker,
        bowler_id: bowler,
      });
      onStarted(updated);
    } catch (err) {
      setError(err.response?.data?.error || "Could not start the match");
    }
  };

  return (
    <div className="section setup-card">
      <div className="section-header">
        <h2>Toss & Opening Line-up</h2>
      </div>
      {error && <div className="toast-error">{error}</div>}
      <form onSubmit={submit}>
        <div className="grid-2">
          <div className="field">
            <label>Toss won by</label>
            <select required value={tossWinnerId} onChange={(e) => setTossWinnerId(e.target.value)}>
              <option value="">Select team</option>
              <option value={match.team_a.id}>{match.team_a.name}</option>
              <option value={match.team_b.id}>{match.team_b.name}</option>
            </select>
          </div>
          <div className="field">
            <label>Elected to</label>
            <select value={decision} onChange={(e) => setDecision(e.target.value)}>
              <option value="bat">Bat</option>
              <option value="bowl">Bowl</option>
            </select>
          </div>
        </div>

        {battingFirstTeamId && (
          <>
            <p className="note">
              {teamName(match, battingFirstTeamId)} bat first &middot; {teamName(match, bowlingFirstTeamId)} bowl first
            </p>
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
          </>
        )}

        <button className="btn primary" type="submit" style={{ marginTop: 16, width: "100%" }} disabled={!battingFirstTeamId}>
          Start Match
        </button>
      </form>
    </div>
  );
}

function teamName(match, id) {
  return id === match.team_a.id ? match.team_a.name : match.team_b.name;
}
