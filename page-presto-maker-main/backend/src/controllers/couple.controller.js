import { query, withTransaction } from "../config/db.js";
import { ApiError, asyncHandler } from "../utils/ApiError.js";
import { publicUser } from "../utils/serialize.js";

const PUBLIC_COLUMNS = "id, username, full_name, bio, avatar_path, profile_completed";

async function activeCoupleId(client, userId) {
  const { rows } = await client.query(
    `SELECT id FROM couples WHERE status = 'active' AND (user1_id = $1 OR user2_id = $1) LIMIT 1`,
    [userId],
  );
  return rows[0]?.id ?? null;
}

export const searchUsers = asyncHandler(async (req, res) => {
  const term = String(req.query.q || "").trim();    // Lấy ra trường q của querry 
  if (term.length < 2) return res.json({ users: [] });  // username < 2, trả luôn danh sách rỗng, tránh mất thời gian truy vấn (vì chắc chắn ko có)

  const { rows } = await query(
    `SELECT ${PUBLIC_COLUMNS} FROM users
      WHERE username ILIKE $1 AND id <> $2     
      ORDER BY username LIMIT 8`,
    [`%${term}%`, req.user.id],
  ); // Tìm username giống term, nhưng id khác id của người tìm ( tránh người dùng tự tìm chính mình )
  res.json({ users: rows });
  // Đây là hàm controller, vẫn cần trả về response, response chính là thông tin partner, trình bày dưới dạng Json
});

export const sendRequest = asyncHandler(async (req, res) => {
  const receiverId = req.body.receiver_id;
  if (!receiverId) throw ApiError.badRequest("receiver_id is required");
  if (receiverId === req.user.id) throw ApiError.badRequest("You cannot invite yourself");
  // xử lý lỗi với Tham số nhập vào : Bất cứ ở Middleware, hay Controller, đều phải kiểm tra lỗi : tham số null, hoặc sai kiểu,...
  // Có lỗi thì throw ra Error 

  const result = await withTransaction(async (client) => {
    if (await activeCoupleId(client, req.user.id)) {
      throw ApiError.conflict("You are already connected with someone");
    }
    if (await activeCoupleId(client, receiverId)) {
      throw ApiError.conflict("That person is already connected with someone");
    } Á
    const { rows } = await client.query(
      `INSERT INTO couple_requests (sender_id, receiver_id) VALUES ($1, $2) RETURNING *`,
      [req.user.id, receiverId],
    );
    return rows[0];
  });

  res.status(201).json({ request: result });
});

async function listRequests(userId, column, otherColumn) {
  const { rows } = await query(
    `SELECT r.*, row_to_json(u) AS other_user  
       FROM couple_requests r
       JOIN (SELECT ${PUBLIC_COLUMNS} FROM users) u ON u.id = r.${otherColumn}
      WHERE r.${column} = $1 AND r.status = 'pending'
      ORDER BY r.created_at DESC`,
    [userId],
  );
  return rows;
}

export const receivedRequests = asyncHandler(async (req, res) => {
  res.json({ requests: await listRequests(req.user.id, "receiver_id", "sender_id") });
});

export const sentRequests = asyncHandler(async (req, res) => {
  res.json({ requests: await listRequests(req.user.id, "sender_id", "receiver_id") });
});

/** Accept / decline / cancel — only the right side of the request may act. */
// updateRequest là tính năng : Accept / Decline 1 request, từ đó update các bảng request, couple
export const updateRequest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  // id này là id của Request, nhưng thắc mắc : FE lấy id request ở đâu ra 
  const status = req.body.status;
  if (!["accepted", "declined", "cancelled"].includes(status)) {
    throw ApiError.badRequest("Invalid status");
  }
  // status chỉ có thể là 1 trong 3 trạng thái, nếu khác, throw lỗi luôn

  // Sử dụng Transaction : do acp, decline yêu cầu 1 chuỗi hành động querry tuần tự, cần đồng thời thực hiện thành công 
  const payload = await withTransaction(async (client) => {
    const { rows } = await client.query(
      "SELECT * FROM couple_requests WHERE id = $1 FOR UPDATE",
      [id],
    );
    const request = rows[0];
    if (!request) throw ApiError.notFound("Request not found");
    if (request.status !== "pending") throw ApiError.conflict("Request is no longer pending");

    const isReceiver = request.receiver_id === req.user.id;
    const isSender = request.sender_id === req.user.id;
    if (status === "cancelled" && !isSender) throw ApiError.forbidden();
    // Tức là người Nhận ko được Gọi API status cancelled 
    if (status !== "cancelled" && !isReceiver) throw ApiError.forbidden();
    // Tức là người gửi chỉ được gửi API status Cancelled 

    /* Như vậy ta thấy, với hàm Transaction này, trước khi xử lý bất kì thao tác nào với db 
    ta sẽ kiểm tra tất cả các lỗi có thể xảy ra, sau đó throw error */

    await client.query("UPDATE couple_requests SET status = $2 WHERE id = $1", [id, status]);

    let couple = null;
    if (status === "accepted") {
      if (await activeCoupleId(client, request.sender_id)) {
        throw ApiError.conflict("The sender is already connected with someone");
      }
      if (await activeCoupleId(client, request.receiver_id)) {
        throw ApiError.conflict("You are already connected with someone");
      }
      const created = await client.query(
        "INSERT INTO couples (user1_id, user2_id) VALUES ($1, $2) RETURNING *",
        [request.sender_id, request.receiver_id],
      );
      couple = created.rows[0];

      // Any other pending invitation for either partner becomes obsolete.
      await client.query(
        `UPDATE couple_requests SET status = 'cancelled'
          WHERE status = 'pending' AND id <> $1
            AND (sender_id IN ($2, $3) OR receiver_id IN ($2, $3))`,
        [id, request.sender_id, request.receiver_id],
      );
    }
    return { couple };
  });

  res.json(payload);
});

export const getPartner = asyncHandler(async (req, res) => {
  const partnerId =
    req.couple.user1_id === req.user.id ? req.couple.user2_id : req.couple.user1_id;
  const { rows } = await query("SELECT * FROM users WHERE id = $1", [partnerId]);
  res.json({ couple: req.couple, partner: publicUser(rows[0]) });
});

export const breakUp = asyncHandler(async (req, res) => {
  await query("UPDATE couples SET status = 'ended' WHERE id = $1", [req.couple.id]);
  res.json({ ok: true });
});
