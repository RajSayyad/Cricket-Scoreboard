module Api
  class MatchesController < ApplicationController
    before_action :set_match, only: [:show, :update, :destroy, :start, :start_second_innings,
                                      :create_ball, :set_next_batsman, :set_next_bowler, :finish, :scorecard]

    def index
      matches = Match.all.order(created_at: :desc)
      matches = matches.where(stage: params[:stage]) if params[:stage].present?
      matches = matches.where(status: params[:status]) if params[:status].present?
      render json: matches.map { |m| match_json(m) }
    end

    def show
      render json: match_json(@match, detailed: true)
    end

    def create
      match = Match.new(match_params)
      match.save!
      render json: match_json(match), status: :created
    end

    def update
      @match.update!(match_params)
      render json: match_json(@match)
    end

    def destroy
      @match.destroy
      head :no_content
    end

    def start
      raise BallRecorder::InvalidState, "Match already started" unless @match.status == "scheduled"

      toss_winner_id = params[:toss_winner_id].to_i
      toss_decision = params[:toss_decision]
      raise BallRecorder::InvalidState, "toss_decision must be bat or bowl" unless %w[bat bowl].include?(toss_decision)

      other_team_id = toss_winner_id == @match.team_a_id ? @match.team_b_id : @match.team_a_id
      batting_first_team_id = toss_decision == "bat" ? toss_winner_id : other_team_id

      @match.update!(
        status: "live",
        toss_winner_id: toss_winner_id,
        toss_decision: toss_decision,
        batting_first_team_id: batting_first_team_id,
        current_innings: 1,
        current_striker_id: params[:striker_id],
        current_non_striker_id: params[:non_striker_id],
        current_bowler_id: params[:bowler_id],
        next_batsman_needed: false,
        next_bowler_needed: false
      )

      render json: match_json(@match, detailed: true)
    end

    def start_second_innings
      raise BallRecorder::InvalidState, "Not awaiting second innings" unless @match.current_innings == 2 && @match.current_striker_id.nil?

      @match.update!(
        current_striker_id: params[:striker_id],
        current_non_striker_id: params[:non_striker_id],
        current_bowler_id: params[:bowler_id],
        next_batsman_needed: false,
        next_bowler_needed: false
      )

      render json: match_json(@match, detailed: true)
    end

    def create_ball
      ball = BallRecorder.new(@match).record!(ball_params)
      @match.reload
      render json: match_json(@match, detailed: true).merge(last_ball: ball_json(ball))
    end

    def set_next_batsman
      raise BallRecorder::InvalidState, "No batsman is needed right now" unless @match.next_batsman_needed?

      if @match.current_striker_id.nil?
        @match.update!(current_striker_id: params[:batsman_id], next_batsman_needed: false)
      else
        @match.update!(current_non_striker_id: params[:batsman_id], next_batsman_needed: false)
      end

      render json: match_json(@match, detailed: true)
    end

    def set_next_bowler
      raise BallRecorder::InvalidState, "No bowler is needed right now" unless @match.next_bowler_needed?

      @match.update!(current_bowler_id: params[:bowler_id], next_bowler_needed: false)
      render json: match_json(@match, detailed: true)
    end

    def finish
      result_type = params[:result_type]
      raise BallRecorder::InvalidState, "Invalid result_type" unless Match::RESULT_TYPES.include?(result_type)

      MatchFinisher.new(@match).finish!(
        result_type: result_type,
        winner_id: params[:winner_id],
        result_note: params[:result_note]
      )
      @match.reload
      render json: match_json(@match, detailed: true)
    end

    def scorecard
      balls = @match.balls.order(:innings_number, :over_number, :ball_in_over, :id)
      render json: {
        match: match_json(@match, detailed: true),
        balls: balls.map { |b| ball_json(b) }
      }
    end

    private

    def set_match
      @match = Match.find(params[:id])
    end

    def match_params
      params.require(:match).permit(:stage, :overs_limit, :players_per_side, :team_a_id, :team_b_id, :scheduled_at)
    end

    def ball_params
      params.permit(:runs_off_bat, :extra_type, :extra_runs, :is_wicket, :wicket_type,
                     :out_player_id, :new_batsman_id, :bowler_id)
    end

    def match_json(m, detailed: false)
      data = {
        id: m.id,
        stage: m.stage,
        status: m.status,
        overs_limit: m.overs_limit,
        players_per_side: m.players_per_side,
        scheduled_at: m.scheduled_at,
        team_a: { id: m.team_a.id, name: m.team_a.name, short_name: m.team_a.short_name },
        team_b: { id: m.team_b.id, name: m.team_b.name, short_name: m.team_b.short_name },
        toss_winner_id: m.toss_winner_id,
        toss_decision: m.toss_decision,
        batting_first_team_id: m.batting_first_team_id,
        current_innings: m.current_innings,
        target: m.target,
        winner_id: m.winner_id,
        winner_name: m.winner&.name,
        result_type: m.result_type,
        result_note: m.result_note,
        innings1: {
          team_id: m.batting_first_team_id,
          runs: m.innings1_runs,
          wickets: m.innings1_wickets,
          overs: m.overs_display(m.innings1_balls)
        },
        innings2: {
          team_id: m.batting_first_team_id ? m.batting_second_team&.id : nil,
          runs: m.innings2_runs,
          wickets: m.innings2_wickets,
          overs: m.overs_display(m.innings2_balls)
        }
      }

      if detailed
        data.merge!(
          next_batsman_needed: m.next_batsman_needed,
          next_bowler_needed: m.next_bowler_needed,
          current_batting_team_id: m.current_batting_team&.id,
          current_bowling_team_id: m.current_bowling_team&.id,
          current_striker_id: m.current_striker_id,
          current_non_striker_id: m.current_non_striker_id,
          current_bowler_id: m.current_bowler_id,
          striker: player_summary(m.current_striker),
          non_striker: player_summary(m.current_non_striker),
          bowler: player_summary(m.current_bowler)
        )
      end

      data
    end

    def player_summary(p)
      return nil unless p
      {
        id: p.id,
        name: p.name,
        runs: p.runs,
        balls_faced: p.balls_faced,
        wickets: p.wickets,
        runs_conceded: p.runs_conceded,
        overs_bowled: p.overs_bowled_display
      }
    end

    def ball_json(b)
      {
        id: b.id,
        innings_number: b.innings_number,
        over_number: b.over_number,
        ball_in_over: b.ball_in_over,
        batsman_id: b.batsman_id,
        batsman_name: b.batsman&.name,
        bowler_id: b.bowler_id,
        bowler_name: b.bowler&.name,
        runs_off_bat: b.runs_off_bat,
        extra_type: b.extra_type,
        extra_runs: b.extra_runs,
        total_runs: b.total_runs,
        is_wicket: b.is_wicket,
        wicket_type: b.wicket_type,
        out_player_id: b.out_player_id
      }
    end
  end
end
