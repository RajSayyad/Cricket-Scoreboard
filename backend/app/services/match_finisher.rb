class MatchFinisher
  WIN_POINTS = 2
  TIE_POINTS = 1
  NO_RESULT_POINTS = 1
  LOSS_POINTS = 0

  def initialize(match)
    @match = match
  end

  def finish!(result_type:, winner_id: nil, result_note: nil)
    match = @match
    ActiveRecord::Base.transaction do
      match.status = "completed"
      match.result_type = result_type
      match.winner_id = winner_id
      match.result_note = result_note
      match.save!

      apply_team_stats!
    end
    match
  end

  private

  def apply_team_stats!
    match = @match
    team_a = match.team_a
    team_b = match.team_b

    first_team = match.batting_first_team_id == team_a.id ? team_a : (match.batting_first_team_id == team_b.id ? team_b : nil)
    second_team = first_team ? (first_team == team_a ? team_b : team_a) : nil

    full_quota_balls = match.overs_limit.to_i * 6

    if first_team && second_team
      first_all_out = match.effective_squad_size(first_team)
      second_all_out = match.effective_squad_size(second_team)
      first_faced = match.innings1_wickets.to_i >= first_all_out ? full_quota_balls : match.innings1_balls.to_i
      second_faced = match.innings2_wickets.to_i >= second_all_out ? full_quota_balls : match.innings2_balls.to_i

      credit_innings(first_team, scored: match.innings1_runs.to_i, faced: first_faced,
                      conceded: match.innings2_runs.to_i, bowled: match.innings2_balls.to_i)
      credit_innings(second_team, scored: match.innings2_runs.to_i, faced: second_faced,
                      conceded: match.innings1_runs.to_i, bowled: match.innings1_balls.to_i)
    end

    team_a.matches_played = team_a.matches_played.to_i + 1
    team_b.matches_played = team_b.matches_played.to_i + 1

    case match.result_type
    when "tie"
      team_a.ties = team_a.ties.to_i + 1
      team_b.ties = team_b.ties.to_i + 1
      team_a.points = team_a.points.to_i + TIE_POINTS
      team_b.points = team_b.points.to_i + TIE_POINTS
    when "no_result"
      team_a.no_results = team_a.no_results.to_i + 1
      team_b.no_results = team_b.no_results.to_i + 1
      team_a.points = team_a.points.to_i + NO_RESULT_POINTS
      team_b.points = team_b.points.to_i + NO_RESULT_POINTS
    else
      winner = match.winner_id == team_a.id ? team_a : team_b
      loser = winner == team_a ? team_b : team_a
      winner.wins = winner.wins.to_i + 1
      winner.points = winner.points.to_i + WIN_POINTS
      loser.losses = loser.losses.to_i + 1
      loser.points = loser.points.to_i + LOSS_POINTS
    end

    team_a.save!
    team_b.save!
  end

  def credit_innings(team, scored:, faced:, conceded:, bowled:)
    team.runs_scored = team.runs_scored.to_i + scored
    team.balls_faced = team.balls_faced.to_i + faced
    team.runs_conceded = team.runs_conceded.to_i + conceded
    team.balls_bowled = team.balls_bowled.to_i + bowled
  end
end
