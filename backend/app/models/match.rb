class Match < ApplicationRecord
  STAGES = %w[group super_six qualifier final].freeze
  STATUSES = %w[scheduled live completed].freeze
  RESULT_TYPES = %w[win tie no_result].freeze

  belongs_to :team_a, class_name: "Team"
  belongs_to :team_b, class_name: "Team"
  has_many :balls, dependent: :destroy

  validates :stage, inclusion: { in: STAGES }
  validates :status, inclusion: { in: STATUSES }, allow_nil: true
  validates :players_per_side, numericality: { greater_than_or_equal_to: 2 }
  validate :teams_must_differ

  before_validation :set_defaults, on: :create

  def winner
    winner_id ? Team.find_by(id: winner_id) : nil
  end

  def toss_winner
    toss_winner_id ? Team.find_by(id: toss_winner_id) : nil
  end

  def batting_first_team
    batting_first_team_id ? Team.find_by(id: batting_first_team_id) : nil
  end

  def batting_second_team
    return nil unless batting_first_team_id
    batting_first_team_id == team_a_id ? team_b : team_a
  end

  def current_batting_team
    return nil unless current_innings
    current_innings == 1 ? batting_first_team : batting_second_team
  end

  def current_bowling_team
    return nil unless current_innings
    current_innings == 1 ? batting_second_team : batting_first_team
  end

  def current_runs
    current_innings == 2 ? innings2_runs.to_i : innings1_runs.to_i
  end

  def current_wickets
    current_innings == 2 ? innings2_wickets.to_i : innings1_wickets.to_i
  end

  def current_balls
    current_innings == 2 ? innings2_balls.to_i : innings1_balls.to_i
  end

  def overs_display(balls)
    "#{balls.to_i / 6}.#{balls.to_i % 6}"
  end

  def current_striker
    current_striker_id ? Player.find_by(id: current_striker_id) : nil
  end

  def current_non_striker
    current_non_striker_id ? Player.find_by(id: current_non_striker_id) : nil
  end

  def current_bowler
    current_bowler_id ? Player.find_by(id: current_bowler_id) : nil
  end

  # Caps the configured players-per-side against how many players a team actually
  # has registered, so a mismatched setting can never leave the game waiting on a
  # batsman who doesn't exist.
  def effective_squad_size(team)
    return players_per_side.to_i unless team
    roster_size = team.players.count
    roster_size.positive? ? [players_per_side.to_i, roster_size].min : players_per_side.to_i
  end

  private

  def set_defaults
    self.status ||= "scheduled"
    self.overs_limit ||= 20
    self.players_per_side ||= 11
    self.current_innings ||= nil
    self.innings1_runs ||= 0
    self.innings1_wickets ||= 0
    self.innings1_balls ||= 0
    self.innings2_runs ||= 0
    self.innings2_wickets ||= 0
    self.innings2_balls ||= 0
  end

  def teams_must_differ
    errors.add(:team_b, "must be different from team A") if team_a_id.present? && team_a_id == team_b_id
  end
end
