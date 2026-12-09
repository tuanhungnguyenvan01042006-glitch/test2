import { useCallback, useEffect, useRef, useState } from "react";
import { memoryApi } from "../api/endpoints.js";
import { fileUrl } from "../api/client.js";
import { Modal } from "../components/Modal.jsx";

export default function Memories() {
  const [memories, setMemories] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ caption: "", memory_date: "", location: "" });
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const trackRef = useRef(null);

  const load = useCallback(() => memoryApi.list().then((d) => setMemories(d.memories)), []);
  useEffect(() => { load(); }, [load]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  function slide(direction) {
    trackRef.current?.scrollBy({ left: direction * 340, behavior: "smooth" });
  }

  async function save(e) {
    e.preventDefault();
    if (!file) { setError("Choose a photo first"); return; }
    setBusy(true); setError("");
    try {
      await memoryApi.create({ file, ...form });
      setOpen(false); setFile(null); setForm({ caption: "", memory_date: "", location: "" });
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(memory) {
    if (!confirm("Delete this memory?")) return;
    await memoryApi.remove(memory.id);
    load();
  }

  return (
    <div className="stack">
      <div className="spread">
        <div>
          <h2>Memories</h2>
          <p className="muted">Slide through the moments you kept.</p>
        </div>
        <button className="btn" onClick={() => setOpen(true)}>Add a memory</button>
      </div>

      {memories.length === 0 ? (
        <div className="card center muted">No memories yet — upload your first photo.</div>
      ) : (
        <div className="gallery">
          <button className="slide-btn prev" onClick={() => slide(-1)} aria-label="Previous">‹</button>
          <div className="gallery-track" ref={trackRef}>
            {memories.map((m) => (
              <figure className="memory" key={m.id} style={{ margin: 0 }}>
                <img src={fileUrl(m.image_path)} alt={m.caption || "A shared memory"} loading="lazy" />
                <figcaption className="memory-body stack">
                  {m.caption && <strong>{m.caption}</strong>}
                  <div className="muted">
                    {m.memory_date ? new Date(m.memory_date).toLocaleDateString() : "No date"}
                    {m.location ? ` · ${m.location}` : ""}
                  </div>
                  <button className="btn danger sm" onClick={() => remove(m)}>Delete</button>
                </figcaption>
              </figure>
            ))}
          </div>
          <button className="slide-btn next" onClick={() => slide(1)} aria-label="Next">›</button>
        </div>
      )}

      {open && (
        <Modal title="New memory" onClose={() => setOpen(false)}>
          <form className="stack" onSubmit={save}>
            {error && <div className="alert error">{error}</div>}
            <div><label>Photo</label>
              <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} />
            </div>
            <div><label>Caption</label><input value={form.caption} onChange={set("caption")} /></div>
            <div><label>Date</label><input type="date" value={form.memory_date} onChange={set("memory_date")} /></div>
            <div><label>Place</label><input value={form.location} onChange={set("location")} /></div>
            <button className="btn" disabled={busy}>{busy ? "Uploading…" : "Save memory"}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
