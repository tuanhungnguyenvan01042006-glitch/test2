import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Avatar } from "./Avatar.jsx";

export function AppShell({ children }) {
  const { user, partner, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="shell">
      <aside className="sidebar">
        <h2 style={{ color: "var(--pink)" }}>EZ‑STORY</h2>
        <nav>
          <NavLink to="/todos">Our Plans</NavLink>
          <NavLink to="/memories">Memories</NavLink>
          <NavLink to="/connect">Connect</NavLink>
          <NavLink to="/requests">Invitations</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
      </aside>
      <div>
        <header className="topbar">
          <div className="row">
            <Avatar user={user} />
            <strong>{user?.full_name || user?.username}</strong>
            {partner && (
              <>
                <span style={{ color: "var(--pink)" }}>♥</span>
                <Avatar user={partner} />
                <strong>{partner.full_name || partner.username}</strong>
              </>
            )}
          </div>
          <button
            className="btn ghost sm"
            onClick={() => { signOut(); navigate("/"); }}
          >
            Sign out
          </button>
        </header>
        <main className="main">{children}</main>
      </div>
    </div>
  );
}
