import { query } from "../config/db.js";
import { ApiError, asyncHandler } from "../utils/ApiError.js";

const CATEGORIES = ["THIS_WEEK", "THIS_MONTH", "COUPLE_GOAL", "OTHER"];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH"];

export const listTodos = asyncHandler(async (req, res) => {
  const { rows } = await query(
    "SELECT * FROM todos WHERE couple_id = $1 ORDER BY created_at DESC",
    [req.couple.id],
  );
  res.json({ todos: rows });
});

export const createTodo = asyncHandler(async (req, res) => {
  const title = String(req.body.title || "").trim();
  if (!title) throw ApiError.badRequest("Title is required");

  const category = CATEGORIES.includes(req.body.category) ? req.body.category : "OTHER";
  const priority = PRIORITIES.includes(req.body.priority) ? req.body.priority : "MEDIUM";

  const { rows } = await query(
    `INSERT INTO todos (couple_id, created_by, title, description, category, priority, due_date, assigned_to)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [
      req.couple.id,
      req.user.id,
      title,
      req.body.description || null,
      category,
      priority,
      req.body.due_date || null,
      req.body.assigned_to || null,
    ],
  );
  res.status(201).json({ todo: rows[0] });
});

/** Ensures the todo belongs to the caller's couple before any write. */
async function assertOwned(todoId, coupleId) {
  const { rows } = await query("SELECT * FROM todos WHERE id = $1 AND couple_id = $2", [
    todoId,
    coupleId,
  ]);
  if (!rows[0]) throw ApiError.notFound("Plan not found");
  return rows[0];
}

export const updateTodo = asyncHandler(async (req, res) => {
  const current = await assertOwned(req.params.id, req.couple.id);
  const body = req.body;

  const status = ["PENDING", "COMPLETED"].includes(body.status) ? body.status : current.status;
  const completing = status === "COMPLETED";

  const { rows } = await query(
    `UPDATE todos SET
       title = $2, description = $3, category = $4, priority = $5,
       due_date = $6, assigned_to = $7, status = $8,
       completed_by = $9, completed_at = $10
     WHERE id = $1 RETURNING *`,
    [
      current.id,
      body.title ?? current.title,
      body.description ?? current.description,
      CATEGORIES.includes(body.category) ? body.category : current.category,
      PRIORITIES.includes(body.priority) ? body.priority : current.priority,
      body.due_date === undefined ? current.due_date : body.due_date || null,
      body.assigned_to === undefined ? current.assigned_to : body.assigned_to || null,
      status,
      completing ? current.completed_by || req.user.id : null,
      completing ? current.completed_at || new Date() : null,
    ],
  );
  res.json({ todo: rows[0] });
});

export const deleteTodo = asyncHandler(async (req, res) => {
  await assertOwned(req.params.id, req.couple.id);
  await query("DELETE FROM todos WHERE id = $1", [req.params.id]);
  res.json({ ok: true });
});
