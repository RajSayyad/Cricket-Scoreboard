class Team < ApplicationRecord
  STAGES = %w[group super_six qualifier final champion eliminated].freeze

  has_many :players, dependent: :destroy
  has_many :matches_as_team_a, class_name: "Match", foreign_key: :team_a_id, dependent: :destroy
  has_many :matches_as_team_b, class_name: "Match", foreign_key: :team_b_id, dependent: :destroy

  validates :name, presence: true, uniqueness: true
  validates :stage, inclusion: { in: STAGES }, allow_nil: true

  before_validation :set_defaults, on: :create

  def matches
    Match.where("team_a_id = :id OR team_b_id = :id", id: id)
  end

  # Net Run Rate = (runs scored / overs faced) - (runs conceded / overs bowled)
  def net_run_rate
    overs_faced = balls_faced.to_f / 6.0
    overs_bowled_f = balls_bowled.to_f / 6.0
    for_rate = overs_faced.zero? ? 0.0 : runs_scored.to_f / overs_faced
    against_rate = overs_bowled_f.zero? ? 0.0 : runs_conceded.to_f / overs_bowled_f
    (for_rate - against_rate).round(3)
  end

  private

  def set_defaults
    self.stage ||= "group"
    self.matches_played ||= 0
    self.wins ||= 0
    self.losses ||= 0
    self.ties ||= 0
    self.no_results ||= 0
    self.points ||= 0
    self.runs_scored ||= 0
    self.balls_faced ||= 0
    self.runs_conceded ||= 0
    self.balls_bowled ||= 0
    self.eliminated ||= false
  end
end
