import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { query } from "../config/db.js";
import { ApiError, asyncHandler } from "../utils/ApiError.js";


export const requireAuth = asyncHandler(async (req, _res, next) => {
  // B1 : kiểm tra có token trong request hay không : Đã đăng nhập hay chưa 
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw ApiError.unauthorized("Missing access token");
  // Quy tắc là : Nếu lỗi, thiếu token,... : Thì Middleware ném về Error ,để FE hiển thị 
  // B2 : kiểm tra xem Token có thỏa mãn ko ( Có bị chỉnh sửa, hoặc hết hạn ko)
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw ApiError.unauthorized("Invalid or expired token");
  }
  // B3 : kiểm tra có user này trong database không, nếu có thì lấy thông tin user ra, truyền vào req, để trạm sau xử lý tiếp với thông tin user hiện tại 
  const { rows } = await query("SELECT * FROM users WHERE id = $1", [payload.sub]);
  if (!rows[0]) throw ApiError.unauthorized("User no longer exists");

  req.user = rows[0];
  next();
});

/**
 * Authorization for the "Couple Space": loads the caller's active couple and
 * rejects the request when they are not part of one.
 */
export const requireCouple = asyncHandler(async (req, _res, next) => {
  const { rows } = await query(
    `SELECT * FROM couples
      WHERE status = 'active' AND (user1_id = $1 OR user2_id = $1) LIMIT 1`,
    [req.user.id],
  );
  if (!rows[0]) throw ApiError.forbidden("You are not connected with a partner yet");
  req.couple = rows[0];
  next();
});
