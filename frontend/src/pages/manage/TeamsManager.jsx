import { useEffect, useState } from "react";
import { TeamsAPI } from "../../api";

const emptyForm = { name: "", short_name: "" };

export default function TeamsManager() {
  const [teams, setTeams] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState({});

  const load = () => TeamsAPI.list().then(setTeams);

  useEffect(() => {
    load();
  }, []);

  const createTeam = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await TeamsAPI.create(form);
      setForm(emptyForm);
      load();
    } catch (err) {
      setError(err.response?.data?.error || "Could not create team");
    }
  };

  const startEdit = (t) => setEditing({ ...editing, [t.id]: { ...t } });
  const cancelEdit = (id) => {
    const next = { ...editing };
    delete next[id];
    setEditing(next);
  };
  const saveEdit = async (id) => {
    try {
      await TeamsAPI.update(id, editing[id]);
      cancelEdit(id);
      load();
    } catch (err) {
      setError(err.response?.data?.error || "Could not update team");
    }
  };

  const toggleEliminated = async (t) => {
    try {
      await TeamsAPI.update(t.id, { eliminated: !t.eliminated });
      load();
    } catch (err) {
      setError(err.response?.data?.error || "Could not update team");
    }
  };

  const removeTeam = async (id) => {
    if (!confirm("Delete this team and all its players/matches?")) return;
    await TeamsAPI.remove(id);
    load();
  };

  return (
    <div>
      {error && <div className="toast-error">{error}</div>}

      <div className="section">
        <div className="section-header">
          <h2>Add Team</h2>
        </div>
        <form className="form-grid" onSubmit={createTeam}>
          <div className="field">
            <label>Team Name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="field">
            <label>Short Name</label>
            <input maxLength={5} value={form.short_name} onChange={(e) => setForm({ ...form, short_name: e.target.value.toUpperCase() })} />
          </div>
          <button className="btn primary" type="submit">
            Add Team
          </button>
        </form>
      </div>

      <div className="section">
        <div className="section-header">
          <h2>Teams ({teams.length})</h2>
        </div>
        <div className="list">
          {teams.map((t) => {
            const e = editing[t.id];
            return (
              <div className="list-row" key={t.id}>
                {e ? (
                  <>
                    <div className="inline-form">
                      <input style={inputStyle} value={e.name} onChange={(ev) => setEditing({ ...editing, [t.id]: { ...e, name: ev.target.value } })} />
                      <input
                        style={{ ...inputStyle, width: 70 }}
                        value={e.short_name || ""}
                        onChange={(ev) => setEditing({ ...editing, [t.id]: { ...e, short_name: ev.target.value.toUpperCase() } })}
                      />
                    </div>
                    <div className="actions">
                      <button className="btn primary small" onClick={() => saveEdit(t.id)}>
                        Save
                      </button>
                      <button className="btn small" onClick={() => cancelEdit(t.id)}>
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="main">
                      {t.name} <span className="pill">{t.short_name}</span>
                      {t.eliminated && (
                        <span className="pill eliminated" style={{ marginLeft: 8 }}>
                          Eliminated
                        </span>
                      )}
                    </div>
                    <div className="meta">
                      <span>Pts {t.points}</span>
                      <span>NRR {t.net_run_rate}</span>
                      <span>
                        {t.wins}W {t.losses}L {t.ties}T
                      </span>
                    </div>
                    <div className="actions">
                      <button className="btn small" onClick={() => startEdit(t)}>
                        Edit
                      </button>
                      <button className={`btn small ${t.eliminated ? "" : "danger"}`} onClick={() => toggleEliminated(t)}>
                        {t.eliminated ? "Reinstate" : "Mark Eliminated"}
                      </button>
                      <button className="btn danger small" onClick={() => removeTeam(t.id)}>
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
          {teams.length === 0 && <div className="empty-state">No teams yet. Add 12 teams to begin the tournament.</div>}
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  background: "var(--panel)",
  border: "1px solid var(--border)",
  color: "var(--text)",
  padding: "7px 8px",
  borderRadius: 6,
  fontSize: 12,
};
