import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { query } from "../config/db.js";
import { ApiError, asyncHandler } from "../utils/ApiError.js";
import { publicUser } from "../utils/serialize.js";

function signToken(userId) {
  return jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

function normalizeUsername(value) {
  return String(value || "").trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
}

export const register = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const username = normalizeUsername(req.body.username);
  const fullName = req.body.full_name ? String(req.body.full_name).trim() : null;

  // Kiểm tra xem Form điền vào chuẩn chưa 
  if (!email.includes("@")) throw ApiError.badRequest("A valid email is required");
  if (password.length < 6) throw ApiError.badRequest("Password must be at least 6 characters");
  if (username.length < 3) throw ApiError.badRequest("Username must be at least 3 characters");   // thắc mắc : các Error này được biểu diễn UI thế nào bên FE

  // Kiểm tra xem có bị trùng email, username ko S
  const taken = await query("SELECT 1 FROM users WHERE email = $1 OR username = $2", [
    email,
    username,
  ]);
  if (taken.rowCount) throw ApiError.conflict("Email or username is already in use");

  const passwordHash = await bcrypt.hash(password, 10);
  const { rows } = await query(
    `INSERT INTO users (email, password_hash, username, full_name)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [email, passwordHash, username, fullName],
  );

  res.status(201).json({ token: signToken(rows[0].id), user: publicUser(rows[0]) });
});

export const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  const { rows } = await query("SELECT * FROM users WHERE email = $1", [email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw ApiError.unauthorized("Wrong email or password");
  }

  res.json({ token: signToken(user.id), user: publicUser(user) });
});

/** Returns the signed-in user together with their couple + partner, if any. */
export const me = asyncHandler(async (req, res) => {
  const { rows: coupleRows } = await query(
    `SELECT * FROM couples
      WHERE status = 'active' AND (user1_id = $1 OR user2_id = $1) LIMIT 1`,
    [req.user.id],
    // Nhờ có việc chạy qua hàm requireAuth trước đó, nên req được thêm thông tin của user, từ đó BE (controller) có thể xử lý dựa trên user hiện tại 
  );
  const couple = coupleRows[0] || null;

  let partner = null;
  if (couple) {
    const partnerId = couple.user1_id === req.user.id ? couple.user2_id : couple.user1_id;
    const { rows } = await query("SELECT * FROM users WHERE id = $1", [partnerId]);
    partner = publicUser(rows[0]);
  }

  res.json({ user: publicUser(req.user), couple, partner });
  // trả về FE thông tin user, couple, partner, sau đó FE tự dùng các thông tin này, render giao diện 
});
// Nhận xét : Controller chính là điểm cuối cùng xử lý dữ liệu, Và phụ trách trả về Response theo yêu cầu chức năng của Req (API call)
