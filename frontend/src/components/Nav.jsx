import { NavLink } from "react-router-dom";

export default function Nav() {
  return (
    <header className="nav">
      <div className="nav-brand">
        <span className="nav-ball">🏏</span>
        <span>Cricket Championship</span>
      </div>
      <nav className="nav-links">
        <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
          Dashboard
        </NavLink>
        <NavLink to="/manage" className={({ isActive }) => (isActive ? "active" : "")}>
          Manage
        </NavLink>
      </nav>
    </header>
  );
}
