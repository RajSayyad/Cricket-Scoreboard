class Player < ApplicationRecord
  ROLES = %w[batsman bowler all_rounder wicket_keeper].freeze

  belongs_to :team
  has_many :balls_faced_records, class_name: "Ball", foreign_key: :batsman_id, dependent: :nullify
  has_many :balls_bowled_records, class_name: "Ball", foreign_key: :bowler_id, dependent: :nullify

  validates :name, presence: true
  validates :role, inclusion: { in: ROLES }, allow_nil: true

  before_validation :set_defaults, on: :create

  def batting_strike_rate
    balls_faced.to_i.zero? ? 0.0 : ((runs.to_f / balls_faced) * 100).round(2)
  end

  def bowling_economy
    overs = balls_bowled.to_f / 6.0
    overs.zero? ? 0.0 : (runs_conceded.to_f / overs).round(2)
  end

  def overs_bowled_display
    "#{balls_bowled.to_i / 6}.#{balls_bowled.to_i % 6}"
  end

  private

  def set_defaults
    self.runs ||= 0
    self.balls_faced ||= 0
    self.fours ||= 0
    self.sixes ||= 0
    self.times_out ||= 0
    self.innings_batted ||= 0
    self.balls_bowled ||= 0
    self.runs_conceded ||= 0
    self.wickets ||= 0
    self.innings_bowled ||= 0
  end
end
