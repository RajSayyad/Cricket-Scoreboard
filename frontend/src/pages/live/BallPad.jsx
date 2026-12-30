import { useEffect, useState } from "react";
import { MatchesAPI } from "../../api";

const EXTRA_OPTIONS = [
  { key: "none", label: "Normal" },
  { key: "wide", label: "Wide" },
  { key: "no_ball", label: "No Ball" },
  { key: "bye", label: "Bye" },
  { key: "leg_bye", label: "Leg Bye" },
];

const WICKET_TYPES = ["bowled", "caught", "lbw", "run_out", "stumped", "hit_wicket", "other"];

export default function BallPad({ match, onUpdated }) {
  const [extraType, setExtraType] = useState("none");
  const [wicketMode, setWicketMode] = useState(false);
  const [wicketType, setWicketType] = useState("bowled");
  const [outPlayerId, setOutPlayerId] = useState(match.striker?.id || "");
  const [pendingRuns, setPendingRuns] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setOutPlayerId(match.striker?.id || "");
  }, [match.striker?.id]);

  const needsConfirm = extraType !== "none" || wicketMode;

  const buildPayload = (runsValue) => {
    const base = wicketMode ? { is_wicket: true, wicket_type: wicketType, out_player_id: outPlayerId } : { is_wicket: false };
    if (extraType === "none") return { ...base, runs_off_bat: runsValue, extra_type: "none", extra_runs: 0 };
    if (extraType === "no_ball") return { ...base, runs_off_bat: runsValue, extra_type: "no_ball", extra_runs: 1 };
    if (extraType === "wide") return { ...base, runs_off_bat: 0, extra_type: "wide", extra_runs: runsValue || 1 };
    return { ...base, runs_off_bat: 0, extra_type: extraType, extra_runs: runsValue };
  };

  const submitBall = async (runsValue) => {
    setError("");
    setBusy(true);
    try {
      const updated = await MatchesAPI.ball(match.id, buildPayload(runsValue));
      onUpdated(updated);
      setWicketMode(false);
      setExtraType("none");
      setPendingRuns(0);
    } catch (err) {
      setError(err.response?.data?.error || "Could not record ball");
    } finally {
      setBusy(false);
    }
  };

  const handlePadClick = (value) => {
    if (needsConfirm) {
      setPendingRuns(value);
    } else {
      submitBall(value);
    }
  };

  const toggleExtra = (key) => {
    setExtraType(extraType === key ? "none" : key);
    setPendingRuns(0);
  };

  const toggleWicket = () => {
    setWicketMode(!wicketMode);
    setPendingRuns(0);
  };

  const padValues = extraType === "wide" ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6];
  const padLabel = extraType === "wide" ? "Total wide runs" : extraType === "bye" ? "Byes" : extraType === "leg_bye" ? "Leg byes" : "Runs";

  return (
    <div className="section">
      <div className="section-header">
        <h2>Record Delivery</h2>
      </div>
      {error && <div className="toast-error">{error}</div>}

      <div className="extras-row">
        {EXTRA_OPTIONS.map((o) => (
          <button
            key={o.key}
            type="button"
            className={`btn small ${extraType === o.key ? "secondary" : ""}`}
            onClick={() => toggleExtra(o.key)}
          >
            {o.label}
          </button>
        ))}
        <button type="button" className={`btn small ${wicketMode ? "danger" : ""}`} onClick={toggleWicket}>
          Wicket
        </button>
      </div>

      {wicketMode && (
        <div className="wicket-box">
          <div className="grid-2">
            <div className="field">
              <label>Dismissal Type</label>
              <select value={wicketType} onChange={(e) => setWicketType(e.target.value)}>
                {WICKET_TYPES.map((w) => (
                  <option key={w} value={w}>
                    {w.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Batter Out</label>
              <select value={outPlayerId} onChange={(e) => setOutPlayerId(e.target.value)}>
                {match.striker && <option value={match.striker.id}>{match.striker.name} (striker)</option>}
                {match.non_striker && <option value={match.non_striker.id}>{match.non_striker.name} (non-striker)</option>}
              </select>
            </div>
          </div>
        </div>
      )}

      <p className="note" style={{ marginTop: 14, marginBottom: 6 }}>
        {padLabel}
      </p>
      <div className="runs-pad">
        {padValues.map((v) => (
          <button
            key={v}
            type="button"
            disabled={busy}
            className={`btn ${pendingRuns === v && needsConfirm ? "secondary" : v === 4 ? "primary" : v === 6 ? "secondary" : ""}`}
            onClick={() => handlePadClick(v)}
          >
            {v}
          </button>
        ))}
      </div>

      {needsConfirm && (
        <button className="btn primary" style={{ marginTop: 14, width: "100%" }} disabled={busy} onClick={() => submitBall(pendingRuns)}>
          Record Ball ({pendingRuns} {padLabel.toLowerCase()}
          {wicketMode ? " · WICKET" : ""})
        </button>
      )}
    </div>
  );
}
