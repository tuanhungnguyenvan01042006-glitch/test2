import { useState } from "react";
import { profileApi, coupleApi } from "../api/endpoints.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Avatar } from "../components/Avatar.jsx";

export default function Profile() {
  const { user, partner, couple, refresh } = useAuth();
  const [form, setForm] = useState({
    full_name: user?.full_name || "",
    date_of_birth: user?.date_of_birth?.slice(0, 10) || "",
    phone: user?.phone || "",
    bio: user?.bio || "",
  });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await profileApi.update(form);
      await refresh();
      setMessage("Profile updated.");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function changeAvatar(e) {
    const file = e.target.files[0];
    if (!file) return;
    await profileApi.uploadAvatar(file);
    await refresh();
  }

  async function endRelationship() {
    if (!confirm("End the couple space? Your shared plans and memories stay in the database.")) return;
    await coupleApi.breakUp();
    await refresh();
  }

  return (
    <div className="grid" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)" }}>
      <form className="card stack" onSubmit={save}>
        <h2>Your profile</h2>
        {message && <div className="alert info">{message}</div>}
        <div className="row">
          <Avatar user={user} size="lg" />
          <div style={{ flex: 1 }}>
            <label>Change photo</label>
            <input type="file" accept="image/*" onChange={changeAvatar} />
          </div>
        </div>
        <div><label>Username</label><input value={user?.username || ""} disabled /></div>
        <div><label>Full name</label><input value={form.full_name} onChange={set("full_name")} /></div>
        <div><label>Date of birth</label><input type="date" value={form.date_of_birth} onChange={set("date_of_birth")} /></div>
        <div><label>Phone</label><input value={form.phone} onChange={set("phone")} /></div>
        <div><label>Bio</label><textarea value={form.bio} onChange={set("bio")} /></div>
        <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
      </form>

      <div className="card stack" style={{ alignSelf: "start" }}>
        <h3>Your partner</h3>
        {partner ? (
          <>
            <div className="row">
              <Avatar user={partner} size="lg" />
              <div>
                <strong>{partner.full_name || partner.username}</strong>
                <div className="muted">@{partner.username}</div>
              </div>
            </div>
            {partner.bio && <p className="muted">{partner.bio}</p>}
            <p className="muted">Together since {new Date(couple.created_at).toLocaleDateString()}</p>
            <button className="btn danger" onClick={endRelationship}>End couple space</button>
          </>
        ) : (
          <p className="muted">You are not connected with anyone yet.</p>
        )}
      </div>
    </div>
  );
}
