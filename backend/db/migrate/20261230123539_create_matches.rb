class CreateMatches < ActiveRecord::Migration[7.0]
  def change
    create_table :matches do |t|
      t.string :stage
      t.string :status
      t.integer :overs_limit
      t.references :team_a, null: false, foreign_key: { to_table: :teams }
      t.references :team_b, null: false, foreign_key: { to_table: :teams }
      t.integer :toss_winner_id
      t.string :toss_decision
      t.integer :batting_first_team_id
      t.integer :current_innings
      t.integer :target
      t.integer :winner_id
      t.string :result_type
      t.string :result_note
      t.integer :innings1_team_id
      t.integer :innings1_runs
      t.integer :innings1_wickets
      t.integer :innings1_balls
      t.integer :innings2_team_id
      t.integer :innings2_runs
      t.integer :innings2_wickets
      t.integer :innings2_balls
      t.integer :current_striker_id
      t.integer :current_non_striker_id
      t.integer :current_bowler_id
      t.boolean :next_batsman_needed
      t.datetime :scheduled_at

      t.timestamps
    end
  end
end
