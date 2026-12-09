import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function SignUp() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: "", username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      await signUp(form);
      navigate("/profile/setup");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="auth-wrap">
      <form className="card auth-card stack" onSubmit={onSubmit}>
        <h2>Start your story</h2>
        <p className="muted">Create an account, then invite your partner.</p>
        {error && <div className="alert error">{error}</div>}
        <div><label>Full name</label><input value={form.full_name} onChange={set("full_name")} /></div>
        <div><label>Username</label><input required minLength={3} value={form.username} onChange={set("username")} /></div>
        <div><label>Email</label><input type="email" required value={form.email} onChange={set("email")} /></div>
        <div><label>Password</label><input type="password" required minLength={6} value={form.password} onChange={set("password")} /></div>
        <button className="btn" disabled={busy}>{busy ? "Creating…" : "Create account"}</button>
        <p className="muted center">Already have one? <Link to="/sign-in" style={{ color: "var(--pink)" }}>Sign in</Link></p>
      </form>
    </div>
  );
}
