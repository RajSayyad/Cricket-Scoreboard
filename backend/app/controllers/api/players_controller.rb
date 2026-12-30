module Api
  class PlayersController < ApplicationController
    def index
      players = Player.all
      players = players.where(team_id: params[:team_id]) if params[:team_id].present?
      render json: players.order(:name).map { |p| player_json(p) }
    end

    def show
      player = Player.find(params[:id])
      render json: player_json(player)
    end

    def create
      player = Player.new(player_params)
      player.save!
      render json: player_json(player), status: :created
    end

    def update
      player = Player.find(params[:id])
      player.update!(player_params)
      render json: player_json(player)
    end

    def destroy
      player = Player.find(params[:id])
      player.destroy
      head :no_content
    end

    private

    def player_params
      params.require(:player).permit(:name, :team_id, :role)
    end

    def player_json(p)
      {
        id: p.id,
        name: p.name,
        role: p.role,
        team_id: p.team_id,
        team_name: p.team&.name,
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
