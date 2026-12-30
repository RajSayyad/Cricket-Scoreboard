import { Routes, Route, Outlet } from "react-router-dom";
import Nav from "./components/Nav";
import Dashboard from "./pages/Dashboard";
import Manage from "./pages/Manage";
import MatchLive from "./pages/MatchLive";
import Scoreboard from "./pages/Scoreboard";
import "./App.css";

function AdminLayout() {
  return (
    <div className="app-shell">
      <Nav />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/scoreboard" element={<Scoreboard />} />
      <Route element={<AdminLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/manage" element={<Manage />} />
        <Route path="/matches/:id" element={<MatchLive />} />
      </Route>
    </Routes>
  );
}
