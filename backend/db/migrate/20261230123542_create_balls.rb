class CreateBalls < ActiveRecord::Migration[7.0]
  def change
    create_table :balls do |t|
      t.references :match, null: false, foreign_key: true
      t.integer :innings_number
      t.integer :over_number
      t.integer :ball_in_over
      t.references :batsman, null: false, foreign_key: { to_table: :players }
      t.references :bowler, null: false, foreign_key: { to_table: :players }
      t.integer :runs_off_bat
      t.string :extra_type
      t.integer :extra_runs
      t.boolean :is_wicket
      t.string :wicket_type
      t.integer :out_player_id
      t.integer :new_batsman_id
      t.integer :batting_team_id
      t.integer :bowling_team_id

      t.timestamps
    end
  end
end
