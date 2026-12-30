class BallRecorder
  class InvalidState < StandardError; end

  def initialize(match)
    @match = match
  end

  def record!(attrs)
    match = @match
    raise InvalidState, "Match is not live" unless match.status == "live"
    raise InvalidState, "Innings not started" unless match.current_innings.present?
    raise InvalidState, "Select the next bowler before bowling" if match.next_bowler_needed? && attrs[:bowler_id].blank?
    raise InvalidState, "Select the next batsman before continuing" if match.next_batsman_needed? && attrs[:new_batsman_id].blank?

    extra_type = attrs[:extra_type].presence || "none"
    runs_off_bat = attrs[:runs_off_bat].to_i
    extra_runs = attrs[:extra_runs].to_i
    is_wicket = ActiveModel::Type::Boolean.new.cast(attrs[:is_wicket])
    striker_id = match.current_striker_id
    non_striker_id = match.current_non_striker_id
    bowler_id = attrs[:bowler_id].presence || match.current_bowler_id

    legal = !%w[wide no_ball].include?(extra_type)
    batting_team = match.current_batting_team
    bowling_team = match.current_bowling_team

    ball = nil

    ActiveRecord::Base.transaction do
      ball = Ball.create!(
        match: match,
        innings_number: match.current_innings,
        over_number: match.current_balls / 6,
        ball_in_over: (match.current_balls % 6) + 1,
        batsman_id: striker_id,
        bowler_id: bowler_id,
        runs_off_bat: runs_off_bat,
        extra_type: extra_type,
        extra_runs: extra_runs,
        is_wicket: is_wicket,
        wicket_type: attrs[:wicket_type],
        out_player_id: is_wicket ? (attrs[:out_player_id].presence || striker_id) : nil,
        batting_team_id: batting_team&.id,
        bowling_team_id: bowling_team&.id
      )

      total_runs = runs_off_bat + extra_runs

      apply_batsman_stats!(striker_id, runs_off_bat, extra_type, legal)
      apply_bowler_stats!(bowler_id, runs_off_bat, extra_runs, extra_type, legal, is_wicket, attrs[:wicket_type])

      if is_wicket
        out_id = attrs[:out_player_id].presence || striker_id
        Player.find(out_id).increment!(:times_out)
      end

      rotate = should_rotate_strike?(runs_off_bat, extra_runs, extra_type)

      new_batsman_id = attrs[:new_batsman_id]
      if is_wicket
        out_id = (attrs[:out_player_id].presence || striker_id).to_i
        if new_batsman_id.present?
          if out_id == striker_id
            striker_id = new_batsman_id.to_i
          else
            non_striker_id = new_batsman_id.to_i
          end
          match.next_batsman_needed = false
        else
          if out_id == striker_id
            striker_id = nil
          else
            non_striker_id = nil
          end
          wickets_after = match.current_wickets + 1
          squad_size = match.effective_squad_size(match.current_batting_team)
          # Last man stands: once only one batsman is left with nobody to replace them,
          # they keep batting alone instead of ending the innings.
          match.next_batsman_needed = wickets_after < squad_size - 1
          # The lone survivor always takes strike, otherwise scoring has no striker to record against.
          if !match.next_batsman_needed && striker_id.nil? && non_striker_id.present?
            striker_id, non_striker_id = non_striker_id, nil
          end
        end
      end

      paired = striker_id.present? && non_striker_id.present?
      striker_id, non_striker_id = non_striker_id, striker_id if rotate && paired

      over_complete = legal && (match.current_balls + 1) % 6 == 0
      if over_complete
        striker_id, non_striker_id = non_striker_id, striker_id if paired
        match.next_bowler_needed = true
        match.current_bowler_id = nil
      else
        match.current_bowler_id = bowler_id
      end

      match.current_striker_id = striker_id
      match.current_non_striker_id = non_striker_id

      increment_innings_counters!(total_runs, legal, is_wicket)

      maybe_transition!
      match.save!
    end

    ball
  end

  private

  def increment_innings_counters!(total_runs, legal, is_wicket)
    match = @match
    if match.current_innings == 1
      match.innings1_runs = match.innings1_runs.to_i + total_runs
      match.innings1_balls = match.innings1_balls.to_i + 1 if legal
      match.innings1_wickets = match.innings1_wickets.to_i + 1 if is_wicket
    else
      match.innings2_runs = match.innings2_runs.to_i + total_runs
      match.innings2_balls = match.innings2_balls.to_i + 1 if legal
      match.innings2_wickets = match.innings2_wickets.to_i + 1 if is_wicket
    end
  end

  def apply_batsman_stats!(striker_id, runs_off_bat, extra_type, legal)
    return if striker_id.blank?
    batsman = Player.find(striker_id)
    counts_for_batsman = legal && !%w[bye leg_bye].include?(extra_type)
    if counts_for_batsman
      batsman.runs = batsman.runs.to_i + runs_off_bat
      batsman.fours = batsman.fours.to_i + 1 if runs_off_bat == 4
      batsman.sixes = batsman.sixes.to_i + 1 if runs_off_bat == 6
    end
    batsman.balls_faced = batsman.balls_faced.to_i + 1 if legal
    batsman.save!
  end

  def apply_bowler_stats!(bowler_id, runs_off_bat, extra_runs, extra_type, legal, is_wicket, wicket_type)
    return if bowler_id.blank?
    bowler = Player.find(bowler_id)
    bowler.balls_bowled = bowler.balls_bowled.to_i + 1 if legal
    charged = %w[bye leg_bye].include?(extra_type) ? runs_off_bat : (runs_off_bat + extra_runs)
    bowler.runs_conceded = bowler.runs_conceded.to_i + charged
    bowler.wickets = bowler.wickets.to_i + 1 if is_wicket && wicket_type != "run_out"
    bowler.save!
  end

  def should_rotate_strike?(runs_off_bat, extra_runs, extra_type)
    case extra_type
    when "bye", "leg_bye"
      extra_runs.odd?
    when "wide"
      extra_runs > 1 && (extra_runs - 1).odd?
    else
      runs_off_bat.odd?
    end
  end

  def maybe_transition!
    match = @match
    wickets = match.current_wickets
    balls = match.current_balls
    full_quota = match.overs_limit.to_i * 6

    squad_size = match.effective_squad_size(match.current_batting_team)
    innings_over = wickets >= squad_size || balls >= full_quota
    chase_complete = match.current_innings == 2 && match.target.present? && match.current_runs >= match.target

    return unless innings_over || chase_complete

    if match.current_innings == 1
      end_first_innings!
    else
      finish_from_second_innings!
    end
  end

  def end_first_innings!
    match = @match
    match.innings1_team_id = match.batting_first_team_id
    match.target = match.innings1_runs.to_i + 1
    match.current_innings = 2
    match.current_striker_id = nil
    match.current_non_striker_id = nil
    match.current_bowler_id = nil
    match.next_batsman_needed = true
    match.next_bowler_needed = true
  end

  def finish_from_second_innings!
    match = @match
    second_team = match.batting_second_team
    first_team = match.batting_first_team
    match.innings2_team_id = second_team.id
    second_runs = match.innings2_runs.to_i
    first_runs = match.innings1_runs.to_i

    if second_runs > first_runs
      winner_id = second_team.id
      result_type = "win"
    elsif second_runs == first_runs
      winner_id = nil
      result_type = "tie"
    else
      winner_id = first_team.id
      result_type = "win"
    end

    match.save!
    MatchFinisher.new(match).finish!(result_type: result_type, winner_id: winner_id)
  end
end
