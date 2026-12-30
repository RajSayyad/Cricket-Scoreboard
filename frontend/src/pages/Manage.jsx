import { useState } from "react";
import TeamsManager from "./manage/TeamsManager";
import PlayersManager from "./manage/PlayersManager";
import MatchesManager from "./manage/MatchesManager";

const TABS = [
  { key: "teams", label: "Teams", component: TeamsManager },
  { key: "players", label: "Players", component: PlayersManager },
  { key: "matches", label: "Matches", component: MatchesManager },
];

export default function Manage() {
  const [active, setActive] = useState("teams");
  const Active = TABS.find((t) => t.key === active).component;

  return (
    <div>
      <div className="page-title">
        <div>
          <h1>Manage Tournament</h1>
          <p>Set up teams, squads and fixtures. Scoring happens on each match's live page.</p>
        </div>
      </div>
      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.key} className={active === t.key ? "active" : ""} onClick={() => setActive(t.key)}>
            {t.label}
          </button>
        ))}
      </div>
      <Active />
    </div>
  );
}
