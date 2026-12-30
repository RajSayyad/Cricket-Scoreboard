module Api
  class TeamsController < ApplicationController
    def index
      teams = Team.all.order(:name)
      render json: teams.map { |t| team_json(t) }
    end

    def standings
      teams = Team.all.to_a.sort_by { |t| [-t.points.to_i, -t.net_run_rate] }
      render json: teams.map { |t| team_json(t) }
    end

    def show
      team = Team.find(params[:id])
      render json: team_json(team).merge(players: team.players.order(:name).map { |p| player_json(p) })
    end

    def create
      team = Team.new(team_params)
      team.save!
      render json: team_json(team), status: :created
    end

    def update
      team = Team.find(params[:id])
      team.update!(team_params)
      render json: team_json(team)
    end

    def destroy
      team = Team.find(params[:id])
      team.destroy
      head :no_content
    end

    private

    def team_params
      params.require(:team).permit(:name, :short_name, :group_name, :stage, :eliminated)
    end

    def team_json(t)
      {
        id: t.id,
        name: t.name,
        short_name: t.short_name,
        group_name: t.group_name,
        stage: t.stage,
        eliminated: t.eliminated,
        matches_played: t.matches_played,
        wins: t.wins,
        losses: t.losses,
        ties: t.ties,
        no_results: t.no_results,
        points: t.points,
        net_run_rate: t.net_run_rate,
        runs_scored: t.runs_scored,
        balls_faced: t.balls_faced,
        runs_conceded: t.runs_conceded,
        balls_bowled: t.balls_bowled
      }
    end

    def player_json(p)
      {
        id: p.id,
        name: p.name,
        role: p.role,
        team_id: p.team_id,
        runs: p.runs,
        balls_faced: p.balls_faced,
        fours: p.fours,
        sixes: p.sixes,
        times_out: p.times_out,
        strike_rate: p.batting_strike_rate,
        balls_bowled: p.balls_bowled,
        overs_bowled: p.overs_bowled_display,
        runs_conceded: p.runs_conceded,
        wickets: p.wickets,
        economy: p.bowling_economy
      }
    end
  end
end
