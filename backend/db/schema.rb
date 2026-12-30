# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[7.0].define(version: 2026_12_30_133214) do
  create_table "balls", force: :cascade do |t|
    t.integer "match_id", null: false
    t.integer "innings_number"
    t.integer "over_number"
    t.integer "ball_in_over"
    t.integer "batsman_id", null: false
    t.integer "bowler_id", null: false
    t.integer "runs_off_bat"
    t.string "extra_type"
    t.integer "extra_runs"
    t.boolean "is_wicket"
    t.string "wicket_type"
    t.integer "out_player_id"
    t.integer "new_batsman_id"
    t.integer "batting_team_id"
    t.integer "bowling_team_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["batsman_id"], name: "index_balls_on_batsman_id"
    t.index ["bowler_id"], name: "index_balls_on_bowler_id"
    t.index ["match_id"], name: "index_balls_on_match_id"
  end

  create_table "matches", force: :cascade do |t|
    t.string "stage"
    t.string "status"
    t.integer "overs_limit"
    t.integer "team_a_id", null: false
    t.integer "team_b_id", null: false
    t.integer "toss_winner_id"
    t.string "toss_decision"
    t.integer "batting_first_team_id"
    t.integer "current_innings"
    t.integer "target"
    t.integer "winner_id"
    t.string "result_type"
    t.string "result_note"
    t.integer "innings1_team_id"
    t.integer "innings1_runs"
    t.integer "innings1_wickets"
    t.integer "innings1_balls"
    t.integer "innings2_team_id"
    t.integer "innings2_runs"
    t.integer "innings2_wickets"
    t.integer "innings2_balls"
    t.integer "current_striker_id"
    t.integer "current_non_striker_id"
    t.integer "current_bowler_id"
    t.boolean "next_batsman_needed"
    t.datetime "scheduled_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.boolean "next_bowler_needed"
    t.integer "players_per_side"
    t.index ["team_a_id"], name: "index_matches_on_team_a_id"
    t.index ["team_b_id"], name: "index_matches_on_team_b_id"
  end

  create_table "players", force: :cascade do |t|
    t.string "name"
    t.integer "team_id", null: false
    t.string "role"
    t.integer "runs"
    t.integer "balls_faced"
    t.integer "fours"
    t.integer "sixes"
    t.integer "times_out"
    t.integer "innings_batted"
    t.integer "balls_bowled"
    t.integer "runs_conceded"
    t.integer "wickets"
    t.integer "innings_bowled"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["team_id"], name: "index_players_on_team_id"
  end

  create_table "teams", force: :cascade do |t|
    t.string "name"
    t.string "short_name"
    t.string "group_name"
    t.string "stage"
    t.integer "matches_played"
    t.integer "wins"
    t.integer "losses"
    t.integer "ties"
    t.integer "no_results"
    t.integer "points"
    t.integer "runs_scored"
    t.integer "balls_faced"
    t.integer "runs_conceded"
    t.integer "balls_bowled"
    t.boolean "eliminated"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  add_foreign_key "balls", "matches"
  add_foreign_key "balls", "players", column: "batsman_id"
  add_foreign_key "balls", "players", column: "bowler_id"
  add_foreign_key "matches", "teams", column: "team_a_id"
  add_foreign_key "matches", "teams", column: "team_b_id"
  add_foreign_key "players", "teams"
end
