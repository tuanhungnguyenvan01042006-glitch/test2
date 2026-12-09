import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { profileApi } from "../api/endpoints.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Avatar } from "../components/Avatar.jsx";

export default function ProfileSetup() {
  const { user, refresh } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: user?.full_name || "",
    date_of_birth: user?.date_of_birth?.slice(0, 10) || "",
    phone: user?.phone || "",
    bio: user?.bio || "",
  });
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      if (file) await profileApi.uploadAvatar(file);
      await profileApi.update(form);
      await refresh();
      navigate("/connect");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <form className="card auth-card stack" onSubmit={onSubmit}>
        <h2>Tell us about you</h2>
        <p className="muted">This is what your partner will see.</p>
        {error && <div className="alert error">{error}</div>}
        <div className="row">
          <Avatar user={user} size="lg" />
          <div style={{ flex: 1 }}>
            <label>Profile photo</label>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} />
          </div>
        </div>
        <div><label>Full name</label><input value={form.full_name} onChange={set("full_name")} /></div>
        <div><label>Date of birth</label><input type="date" value={form.date_of_birth} onChange={set("date_of_birth")} /></div>
        <div><label>Phone</label><input value={form.phone} onChange={set("phone")} /></div>
        <div><label>Short bio</label><textarea value={form.bio} onChange={set("bio")} /></div>
        <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save and continue"}</button>
      </form>
    </div>
  );
}
