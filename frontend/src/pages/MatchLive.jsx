import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { MatchesAPI } from "../api";
import { crr, rrr } from "../utils";
import TossSetup from "./live/TossSetup";
import SecondInningsSetup from "./live/SecondInningsSetup";
import NextBatsmanPicker from "./live/NextBatsmanPicker";
import NextBowlerPicker from "./live/NextBowlerPicker";
import BallPad from "./live/BallPad";
import ScorecardView from "./live/ScorecardView";

export default function MatchLive() {
  const { id } = useParams();
  const [match, setMatch] = useState(null);
  const [balls, setBalls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    MatchesAPI.get(id).then((m) => {
      setMatch(m);
      setLoading(false);
      if (m.status !== "scheduled") {
        MatchesAPI.scorecard(id).then((d) => setBalls(d.balls));
      }
    });
  }, [id]);

  useEffect(() => {
    if (!match || match.status !== "live") return;
    const interval = setInterval(() => {
      MatchesAPI.scorecard(id).then((d) => {
        setMatch(d.match);
        setBalls(d.balls);
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [id, match?.status]);

  const handleUpdated = (updatedMatch) => {
    setMatch(updatedMatch);
    MatchesAPI.scorecard(id).then((d) => setBalls(d.balls));
  };

  if (loading || !match) return <div className="empty-state">Loading match...</div>;

  return (
    <div>
      <div className="page-title">
        <div>
          <h1>
            {match.team_a.name} <span className="vs">vs</span> {match.team_b.name}
          </h1>
          <p>
            {match.overs_limit} overs · {match.players_per_side} players a side
          </p>
        </div>
        <Link to="/manage" className="btn small">
          ← Back to Manage
        </Link>
      </div>

      {match.status !== "scheduled" && <ScoreHero match={match} />}

      {match.status === "scheduled" && <TossSetup match={match} onStarted={handleUpdated} />}

      {match.status === "live" && match.current_innings === 2 && !match.current_striker_id && (
        <SecondInningsSetup match={match} onUpdated={handleUpdated} />
      )}

      {match.status === "live" && (match.current_striker_id || match.current_innings === 1) && (
        <>
          {(match.current_striker_id || match.current_non_striker_id) && <PlayersStrip match={match} />}
          <BallsStrip balls={balls} inningsNumber={match.current_innings} />
          {match.next_batsman_needed ? (
            <NextBatsmanPicker match={match} balls={balls} onUpdated={handleUpdated} />
          ) : match.next_bowler_needed ? (
            <NextBowlerPicker match={match} balls={balls} onUpdated={handleUpdated} />
          ) : match.current_striker_id ? (
            <BallPad match={match} onUpdated={handleUpdated} />
          ) : null}
        </>
      )}

      {match.status === "completed" && (
        <>
          <div className="section" style={{ textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: "var(--accent)" }}>
              {match.result_type === "tie" ? "Match Tied" : `${match.winner_name} won`}
            </div>
            {match.result_note && <div className="note">{match.result_note}</div>}
          </div>
          <ScorecardView match={match} balls={balls} />
        </>
      )}
    </div>
  );
}

function ScoreHero({ match }) {
  const inn1 = match.innings1;
  const inn2 = match.innings2;
  const battingSecond = match.current_innings === 2;
  const ballsBowled2 = oversToBalls(inn2.overs);
  const ballsLeft = match.overs_limit * 6 - ballsBowled2;

  return (
    <div className="score-hero">
      <div className="teams-row">
        <div className="team-block">
          <div className="tname">{nameFor(match, inn1.team_id) || match.team_a.name}</div>
          <div className="tscore">
            {inn1.runs}/{inn1.wickets}
          </div>
          <div className="tovers">{inn1.overs} ov</div>
        </div>
        <div className="vs-mid">{match.status === "live" ? <span className="badge live">Live</span> : "FINAL"}</div>
        <div className="team-block">
          <div className="tname">{nameFor(match, inn2.team_id) || "Yet to bat"}</div>
          <div className="tscore">
            {inn2.team_id ? `${inn2.runs}/${inn2.wickets}` : "-"}
          </div>
          <div className="tovers">{inn2.team_id ? `${inn2.overs} ov` : ""}</div>
        </div>
      </div>
      {battingSecond && match.target && match.status === "live" && (
        <div className="target-line">
          Need {Math.max(match.target - inn2.runs, 0)} runs off {Math.max(ballsLeft, 0)} balls · CRR {crr(inn2.runs, ballsBowled2)} · RRR{" "}
          {rrr(match.target, inn2.runs, ballsLeft)}
        </div>
      )}
    </div>
  );
}

function PlayersStrip({ match }) {
  return (
    <div className="players-strip">
      <div className="player-chip">
        <div className="role">Striker *</div>
        <div className="pname">{match.striker ? match.striker.name : "—"}</div>
        <div className="pstat">{match.striker ? `${match.striker.runs} (${match.striker.balls_faced})` : ""}</div>
      </div>
      <div className="player-chip">
        <div className="role">Non-Striker</div>
        <div className="pname">{match.non_striker ? match.non_striker.name : "—"}</div>
        <div className="pstat">{match.non_striker ? `${match.non_striker.runs} (${match.non_striker.balls_faced})` : ""}</div>
      </div>
      <div className="player-chip">
        <div className="role">Bowler</div>
        <div className="pname">{match.bowler ? match.bowler.name : "—"}</div>
        <div className="pstat">
          {match.bowler ? `${match.bowler.wickets}/${match.bowler.runs_conceded} (${match.bowler.overs_bowled} ov)` : ""}
        </div>
      </div>
    </div>
  );
}

function BallsStrip({ balls, inningsNumber }) {
  const recent = balls.filter((b) => b.innings_number === inningsNumber).slice(-12);
  if (recent.length === 0) return null;
  return (
    <div className="section" style={{ padding: "14px 20px" }}>
      <div className="note" style={{ marginBottom: 8 }}>
        This Innings
      </div>
      <div className="balls-strip">
        {recent.map((b) => (
          <span key={b.id} className={`ball-chip ${b.is_wicket ? "wicket" : b.total_runs === 6 ? "six" : b.total_runs === 4 ? "boundary" : ""}`}>
            {ballLabel(b)}
          </span>
        ))}
      </div>
    </div>
  );
}

function ballLabel(b) {
  if (b.is_wicket) return "W";
  if (b.extra_type === "wide") return `${b.extra_runs}wd`;
  if (b.extra_type === "no_ball") return `${b.total_runs}nb`;
  if (b.extra_type === "bye") return `${b.extra_runs}b`;
  if (b.extra_type === "leg_bye") return `${b.extra_runs}lb`;
  return b.runs_off_bat;
}

function nameFor(match, teamId) {
  if (!teamId) return null;
  return teamId === match.team_a.id ? match.team_a.name : match.team_b.name;
}

function oversToBalls(oversStr) {
  const [o, b] = oversStr.split(".").map(Number);
  return o * 6 + b;
}
