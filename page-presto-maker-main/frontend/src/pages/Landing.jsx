import { Link } from "react-router-dom";
import hero from "../assets/hero-couple.jpg";
import { useAuth } from "../context/AuthContext.jsx";

export default function Landing() {
  const { user } = useAuth();
  return (
    <div className="container">
      <header className="spread" style={{ padding: "1.5rem 0" }}>
        <h2 style={{ color: "var(--pink)" }}>EZ‑STORY</h2>
        <div className="row">
          {user ? (
            <Link className="btn" to="/todos">Open our space</Link>
          ) : (
            <>
              <Link className="btn ghost" to="/sign-in">Sign in</Link>
              <Link className="btn" to="/sign-up">Create account</Link>
            </>
          )}
        </div>
      </header>

      <section className="hero">
        <div className="stack">
          <span className="badge">A private space for two</span>
          <h1>Keep your plans and your memories in one place.</h1>
          <p className="muted">
            EZ‑STORY is a small couple space: a shared to‑do list for what you want to do
            together, and a sliding gallery for the photos you never want to lose.
          </p>
          <div className="row">
            <Link className="btn" to="/sign-up">Start your story</Link>
            <Link className="btn ghost" to="/sign-in">I already have an account</Link>
          </div>
        </div>
        <img src={hero} alt="A couple sharing a quiet moment together" />
      </section>

      <section className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", paddingBottom: "4rem" }}>
        <div className="card"><h3>Shared plans</h3><p className="muted">Weekly, monthly and long term couple goals — with who finished what.</p></div>
        <div className="card"><h3>Sliding memories</h3><p className="muted">Photos with captions, dates and places in a horizontal gallery.</p></div>
        <div className="card"><h3>Just the two of you</h3><p className="muted">Every row is scoped to your couple by the API. Nobody else can read it.</p></div>
      </section>
    </div>
  );
}
