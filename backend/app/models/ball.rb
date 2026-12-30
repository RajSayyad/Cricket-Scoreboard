class Ball < ApplicationRecord
  EXTRA_TYPES = %w[none wide no_ball bye leg_bye].freeze

  belongs_to :match
  belongs_to :batsman, class_name: "Player"
  belongs_to :bowler, class_name: "Player"

  validates :extra_type, inclusion: { in: EXTRA_TYPES }, allow_nil: true

  def total_runs
    runs_off_bat.to_i + extra_runs.to_i
  end

  def legal_delivery?
    !%w[wide no_ball].include?(extra_type)
  end
end
