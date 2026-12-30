class CreateTeams < ActiveRecord::Migration[7.0]
  def change
    create_table :teams do |t|
      t.string :name
      t.string :short_name
      t.string :group_name
      t.string :stage
      t.integer :matches_played
      t.integer :wins
      t.integer :losses
      t.integer :ties
      t.integer :no_results
      t.integer :points
      t.integer :runs_scored
      t.integer :balls_faced
      t.integer :runs_conceded
      t.integer :balls_bowled
      t.boolean :eliminated

      t.timestamps
    end
  end
end
