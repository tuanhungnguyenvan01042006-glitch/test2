import { ApiError } from "../utils/ApiError.js";

export function notFoundHandler(_req, res) {
  res.status(404).json({ message: "Route not found" });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ message: err.message });
  }
  if (err?.code === "23505") {
    return res.status(409).json({ message: "That value is already taken" });
  }
  if (err?.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "Image is too large (max 8MB)" });
  }
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server" });
}
