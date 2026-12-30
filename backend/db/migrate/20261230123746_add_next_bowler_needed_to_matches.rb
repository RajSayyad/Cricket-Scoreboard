class AddNextBowlerNeededToMatches < ActiveRecord::Migration[7.0]
  def change
    add_column :matches, :next_bowler_needed, :boolean
  end
end
