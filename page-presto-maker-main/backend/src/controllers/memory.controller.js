import { unlink } from "node:fs/promises";
import path from "node:path";
import { query } from "../config/db.js";
import { ApiError, asyncHandler } from "../utils/ApiError.js";
import { UPLOAD_ROOT } from "../middleware/upload.js";

export const listMemories = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT * FROM memories WHERE couple_id = $1
      ORDER BY memory_date DESC NULLS LAST, created_at DESC`,
    [req.couple.id],
  );
  res.json({ memories: rows });
});

export const createMemory = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest("An image is required");

  const { rows } = await query(
    `INSERT INTO memories (couple_id, uploaded_by, image_path, caption, memory_date, location)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [
      req.couple.id,
      req.user.id,
      `memories/${req.file.filename}`,
      req.body.caption || null,
      req.body.memory_date || null,
      req.body.location || null,
    ],
  );
  res.status(201).json({ memory: rows[0] });
});

export const updateMemory = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `UPDATE memories SET caption = $3, memory_date = $4, location = $5
      WHERE id = $1 AND couple_id = $2 RETURNING *`,
    [
      req.params.id,
      req.couple.id,
      req.body.caption || null,
      req.body.memory_date || null,
      req.body.location || null,
    ],
  );
  if (!rows[0]) throw ApiError.notFound("Memory not found");
  res.json({ memory: rows[0] });
});

export const deleteMemory = asyncHandler(async (req, res) => {
  const { rows } = await query(
    "DELETE FROM memories WHERE id = $1 AND couple_id = $2 RETURNING *",
    [req.params.id, req.couple.id],
  );
  if (!rows[0]) throw ApiError.notFound("Memory not found");
  await unlink(path.join(UPLOAD_ROOT, rows[0].image_path)).catch(() => {});
  res.json({ ok: true });
});
