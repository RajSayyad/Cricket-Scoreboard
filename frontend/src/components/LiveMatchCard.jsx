import { Link } from "react-router-dom";
import { crr, rrr } from "../utils";

export default function LiveMatchCard({ match, clickable = true }) {
  const inn2 = match.innings2;
  const battingSecond = match.current_innings === 2;
  const ballsBowled2 = oversToBalls(inn2.overs);
  const ballsLeft = battingSecond ? match.overs_limit * 6 - ballsBowled2 : null;

  const Wrapper = clickable ? Link : "div";
  const wrapperProps = clickable ? { to: `/matches/${match.id}` } : {};

  return (
    <Wrapper {...wrapperProps} className="live-card">
      <div className="live-card-header">
        <span className="badge live">Live</span>
      </div>
      <div className="live-teams">
        <div className="live-team-score">
          <span className="name">{match.team_a.short_name || match.team_a.name}</span>
          <span className="score">{scoreForTeam(match, match.team_a.id)}</span>
          <span className="overs">{oversForTeam(match, match.team_a.id)} ov</span>
        </div>
        <div className="vs">vs</div>
        <div className="live-team-score">
          <span className="name">{match.team_b.short_name || match.team_b.name}</span>
          <span className="score">{scoreForTeam(match, match.team_b.id)}</span>
          <span className="overs">{oversForTeam(match, match.team_b.id)} ov</span>
        </div>
      </div>

      {battingSecond && match.target && (
        <div className="note" style={{ textAlign: "center" }}>
          Need {Math.max(match.target - inn2.runs, 0)} off {ballsLeft} balls · CRR {crr(inn2.runs, ballsBowled2)} · RRR{" "}
          {rrr(match.target, inn2.runs, ballsLeft)}
        </div>
      )}

      <div className="live-players">
        <div className="col">
          <span className="label">Striker *</span>
          <strong>{match.striker ? `${match.striker.name} ${match.striker.runs} (${match.striker.balls_faced})` : "-"}</strong>
        </div>
        <div className="col">
          <span className="label">Non-Striker</span>
          <strong>
            {match.non_striker ? `${match.non_striker.name} ${match.non_striker.runs} (${match.non_striker.balls_faced})` : "-"}
          </strong>
        </div>
        <div className="col">
          <span className="label">Bowler</span>
          <strong>
            {match.bowler ? `${match.bowler.name} ${match.bowler.wickets}/${match.bowler.runs_conceded} (${match.bowler.overs_bowled})` : "-"}
          </strong>
        </div>
      </div>
    </Wrapper>
  );
}

function oversToBalls(oversStr) {
  const [o, b] = oversStr.split(".").map(Number);
  return o * 6 + b;
}

function scoreForTeam(match, teamId) {
  if (match.innings1.team_id === teamId) return `${match.innings1.runs}/${match.innings1.wickets}`;
  if (match.innings2.team_id === teamId) return `${match.innings2.runs}/${match.innings2.wickets}`;
  return "Yet to bat";
}

function oversForTeam(match, teamId) {
  if (match.innings1.team_id === teamId) return match.innings1.overs;
  if (match.innings2.team_id === teamId) return match.innings2.overs;
  return "0.0";
}
