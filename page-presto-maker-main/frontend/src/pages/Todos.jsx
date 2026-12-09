import { useCallback, useEffect, useState } from "react";
import { todoApi } from "../api/endpoints.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Modal } from "../components/Modal.jsx";

const CATEGORIES = [
  ["THIS_WEEK", "This Week"],
  ["THIS_MONTH", "This Month"],
  ["COUPLE_GOAL", "Couple Goals"],
  ["OTHER", "Other"],
];

const emptyForm = {
  title: "", description: "", category: "THIS_WEEK",
  priority: "MEDIUM", due_date: "", assigned_to: "",
};

export default function Todos() {
  const { user, partner } = useAuth();
  const [todos, setTodos] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(() => todoApi.list().then((d) => setTodos(d.todos)), []);
  useEffect(() => { load(); }, [load]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  function openNew() { setEditing(null); setForm(emptyForm); setOpen(true); }
  function openEdit(todo) {
    setEditing(todo);
    setForm({
      title: todo.title,
      description: todo.description || "",
      category: todo.category,
      priority: todo.priority,
      due_date: todo.due_date?.slice(0, 10) || "",
      assigned_to: todo.assigned_to || "",
    });
    setOpen(true);
  }

  async function save(e) {
    e.preventDefault();
    const payload = { ...form, due_date: form.due_date || null, assigned_to: form.assigned_to || null };
    if (editing) await todoApi.update(editing.id, payload);
    else await todoApi.create(payload);
    setOpen(false);
    load();
  }

  async function toggle(todo) {
    await todoApi.update(todo.id, {
      status: todo.status === "COMPLETED" ? "PENDING" : "COMPLETED",
    });
    load();
  }

  async function remove(todo) {
    if (!confirm("Delete this plan?")) return;
    await todoApi.remove(todo.id);
    load();
  }

  const done = todos.filter((t) => t.status === "COMPLETED").length;
  const nameOf = (id) =>
    id === user?.id ? "you" : id === partner?.id ? partner.full_name || partner.username : "someone";

  return (
    <div className="stack">
      <div className="spread">
        <div>
          <h2>Our plans</h2>
          <p className="muted">{done} of {todos.length} done together</p>
        </div>
        <button className="btn" onClick={openNew}>Add a plan</button>
      </div>

      <div className="progress">
        <span style={{ width: todos.length ? `${(done / todos.length) * 100}%` : "0%" }} />
      </div>

      {CATEGORIES.map(([key, label]) => {
        const items = todos.filter((t) => t.category === key);
        if (items.length === 0) return null;
        return (
          <div className="card" key={key}>
            <h3>{label}</h3>
            {items.map((todo) => (
              <div className={`todo ${todo.status === "COMPLETED" ? "done" : ""}`} key={todo.id}>
                <button
                  className={`check ${todo.status === "COMPLETED" ? "on" : ""}`}
                  onClick={() => toggle(todo)}
                  aria-label="Toggle completed"
                />
                <div style={{ flex: 1 }}>
                  <div className="todo-title"><strong>{todo.title}</strong></div>
                  {todo.description && <div className="muted">{todo.description}</div>}
                  <div className="row" style={{ marginTop: ".35rem", flexWrap: "wrap" }}>
                    <span className="badge">{todo.priority}</span>
                    {todo.due_date && <span className="muted">Due {todo.due_date.slice(0, 10)}</span>}
                    {todo.assigned_to && <span className="muted">for {nameOf(todo.assigned_to)}</span>}
                    {todo.completed_by && <span className="muted">done by {nameOf(todo.completed_by)}</span>}
                  </div>
                </div>
                <div className="row">
                  <button className="btn ghost sm" onClick={() => openEdit(todo)}>Edit</button>
                  <button className="btn danger sm" onClick={() => remove(todo)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        );
      })}

      {todos.length === 0 && (
        <div className="card center muted">No plans yet — add the first thing you want to do together.</div>
      )}

      {open && (
        <Modal title={editing ? "Edit plan" : "New plan"} onClose={() => setOpen(false)}>
          <form className="stack" onSubmit={save}>
            <div><label>Title</label><input required value={form.title} onChange={set("title")} /></div>
            <div><label>Description</label><textarea value={form.description} onChange={set("description")} /></div>
            <div><label>Category</label>
              <select value={form.category} onChange={set("category")}>
                {CATEGORIES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </div>
            <div><label>Priority</label>
              <select value={form.priority} onChange={set("priority")}>
                <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option>
              </select>
            </div>
            <div><label>Due date</label><input type="date" value={form.due_date} onChange={set("due_date")} /></div>
            <div><label>Assigned to</label>
              <select value={form.assigned_to} onChange={set("assigned_to")}>
                <option value="">Both of us</option>
                <option value={user?.id}>{user?.full_name || user?.username}</option>
                {partner && <option value={partner.id}>{partner.full_name || partner.username}</option>}
              </select>
            </div>
            <button className="btn">{editing ? "Save changes" : "Add plan"}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
