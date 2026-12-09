import { useEffect, useState } from "react";
import { coupleApi } from "../api/endpoints.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Avatar } from "../components/Avatar.jsx";

export default function Connect() {
  const { couple, partner } = useAuth();
  const [term, setTerm] = useState("");
  const [results, setResults] = useState([]);
  const [sent, setSent] = useState([]);
  const [message, setMessage] = useState("");

  const loadSent = () => coupleApi.sent().then((d) => setSent(d.requests));

  useEffect(() => { loadSent(); }, []);

  useEffect(() => {
    if (term.trim().length < 2) { setResults([]); return; }
    const id = setTimeout(() => {
      coupleApi.search(term).then((d) => setResults(d.users)).catch(() => setResults([]));
    }, 300);
    return () => clearTimeout(id);
  }, [term]);

  async function invite(userId) {
    setMessage("");
    try {
      await coupleApi.sendRequest(userId);
      setMessage("Invitation sent 💌");
      loadSent();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function cancel(id) {
    await coupleApi.updateRequest(id, "cancelled");
    loadSent();
  }

  if (couple) {
    return (
      <div className="card stack">
        <h2>You are connected</h2>
        <div className="row">
          <Avatar user={partner} size="lg" />
          <div>
            <strong>{partner?.full_name || partner?.username}</strong>
            <div className="muted">@{partner?.username}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)" }}>
      <div className="card stack">
        <h2>Find your partner</h2>
        <p className="muted">Search by username and send a “Set Love” invitation.</p>
        {message && <div className="alert info">{message}</div>}
        <input placeholder="Type a username…" value={term} onChange={(e) => setTerm(e.target.value)} />
        <div className="stack">
          {results.map((u) => (
            <div key={u.id} className="spread">
              <div className="row">
                <Avatar user={u} />
                <div>
                  <strong>{u.full_name || u.username}</strong>
                  <div className="muted">@{u.username}</div>
                </div>
              </div>
              <button className="btn sm" onClick={() => invite(u.id)}>Set Love ♥</button>
            </div>
          ))}
          {term.trim().length >= 2 && results.length === 0 && (
            <p className="muted">No one found with that username.</p>
          )}
        </div>
      </div>

      <div className="card stack" style={{ alignSelf: "start" }}>
        <h3>Invitations you sent</h3>
        {sent.length === 0 && <p className="muted">Nothing pending.</p>}
        {sent.map((r) => (
          <div key={r.id} className="spread">
            <div className="row">
              <Avatar user={r.other_user} />
              <span>@{r.other_user?.username}</span>
            </div>
            <button className="btn ghost sm" onClick={() => cancel(r.id)}>Cancel</button>
          </div>
        ))}
      </div>
    </div>
  );
}
