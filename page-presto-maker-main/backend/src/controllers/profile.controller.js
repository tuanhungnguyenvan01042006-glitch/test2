import { unlink } from "node:fs/promises";
import path from "node:path";
import { query } from "../config/db.js";
import { asyncHandler } from "../utils/ApiError.js";
import { publicUser } from "../utils/serialize.js";
import { UPLOAD_ROOT } from "../middleware/upload.js";

export const updateProfile = asyncHandler(async (req, res) => {
  const { full_name, date_of_birth, phone, bio } = req.body;
  const { rows } = await query(
    `UPDATE users SET
       full_name = COALESCE($2, full_name),
       date_of_birth = $3,
       phone = $4,
       bio = $5,
       profile_completed = TRUE
     WHERE id = $1 RETURNING *`,
    [req.user.id, full_name ?? null, date_of_birth || null, phone || null, bio || null],
  );
  res.json({ user: publicUser(rows[0]) });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  const relativePath = `avatars/${req.file.filename}`;

  if (req.user.avatar_path) {
    await unlink(path.join(UPLOAD_ROOT, req.user.avatar_path)).catch(() => {});
  }

  const { rows } = await query(
    "UPDATE users SET avatar_path = $2 WHERE id = $1 RETURNING *",
    [req.user.id, relativePath],
  );
  res.json({ user: publicUser(rows[0]) });
});
