class CreatePlayers < ActiveRecord::Migration[7.0]
  def change
    create_table :players do |t|
      t.string :name
      t.references :team, null: false, foreign_key: true
      t.string :role
      t.integer :runs
      t.integer :balls_faced
      t.integer :fours
      t.integer :sixes
      t.integer :times_out
      t.integer :innings_batted
      t.integer :balls_bowled
      t.integer :runs_conceded
      t.integer :wickets
      t.integer :innings_bowled

      t.timestamps
    end
  end
end
