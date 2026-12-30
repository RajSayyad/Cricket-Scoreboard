# Cricket Scoreboard

A full tournament scoreboard system: Rails API backend + React frontend.

## Structure

- `backend/` — Rails 7 API (SQLite). Teams, players, matches, ball-by-ball scoring, points table.
- `frontend/` — React (Vite) app. Public dashboard + an admin "Manage" area for teams, players, fixtures and live scoring.

## Running locally

```
# Terminal 1 — API on :3000
cd backend
bundle install
bin/rails db:create db:migrate db:seed   # seeds 12 demo teams with 11 players each
bin/rails s -p 3000

# Terminal 2 — frontend on :5173
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Tournament format

12 teams, split into Group A and Group B (6 each). Set `group_name` and `stage` per team from
**Manage → Teams**.

1. **Group Stage** — round robin within each 6-team group.
2. **Super Six** — top 3 of each group (6 teams) play each other.
3. **Playoffs** — Rank 1 from the Super Six goes straight to the **Final**. Rank 2 and Rank 3 play
   a **Qualifier**; its winner joins Rank 1 in the Final.

Move a team between stages/groups at any time from **Manage → Teams**; the dashboard re-groups the
standings automatically.

## Points & ranking

- Win = 2 points, Tie / No Result = 1 point, Loss = 0 points.
- Teams are ranked by points, then by **Net Run Rate** (NRR):
  `NRR = (runs scored / overs faced) − (runs conceded / overs bowled)`.
  A team bowled all out is credited with its full allotted overs faced, per standard cricket rules.

## Scoring a match

From **Manage → Matches**, create a fixture, then open it (it routes to `/matches/:id`):

1. **Toss** — pick the toss winner, bat/bowl decision, opening striker/non-striker and opening bowler.
2. **Ball by ball** — record runs, extras (wide/no-ball/bye/leg-bye) and wickets. The app tracks the
   striker, non-striker, bowler, strike rotation, overs and automatically prompts for a new batter
   after a wicket or a new bowler at the end of an over.
3. Innings complete automatically on all-out, overs completed, or (second innings) target reached —
   you're then prompted to set up the second innings.
4. On completion, team points/NRR update automatically and the match result shows on the dashboard.

You can also force a result (walkover, washed out, etc.) from **Manage → Matches → Force Result**.
