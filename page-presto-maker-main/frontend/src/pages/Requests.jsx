import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { coupleApi } from "../api/endpoints.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Avatar } from "../components/Avatar.jsx";

export default function Requests() {
  const { refresh } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    coupleApi.received().then((d) => setRequests(d.requests));
  }, []);

  useEffect(() => { load(); }, [load]);

  async function respond(id, status) {
    setError("");
    try {
      await coupleApi.updateRequest(id, status);
      await refresh();
      if (status === "accepted") navigate("/todos");
      else load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card stack">
      <h2>Invitations</h2>
      <p className="muted">Someone wants to build a story with you.</p>
      {error && <div className="alert error">{error}</div>}
      {requests.length === 0 && <p className="muted">No pending invitations.</p>}
      {requests.map((r) => (
        <div key={r.id} className="spread">
          <div className="row">
            <Avatar user={r.other_user} />
            <div>
              <strong>{r.other_user?.full_name || r.other_user?.username}</strong>
              <div className="muted">@{r.other_user?.username}</div>
            </div>
          </div>
          <div className="row">
            <button className="btn sm" onClick={() => respond(r.id, "accepted")}>Accept ♥</button>
            <button className="btn ghost sm" onClick={() => respond(r.id, "declined")}>Decline</button>
          </div>
        </div>
      ))}
    </div>
  );
}
