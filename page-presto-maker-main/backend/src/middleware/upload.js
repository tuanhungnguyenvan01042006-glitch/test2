import { existsSync, mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

export const UPLOAD_ROOT = path.resolve(process.cwd(), "uploads");

/** Builds a Multer middleware writing into uploads/<folder>. */
export function uploadImage(folder) {
  const dest = path.join(UPLOAD_ROOT, folder);
  if (!existsSync(dest)) mkdirSync(dest, { recursive: true });

  return multer({
    storage: multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, dest),
      filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase() || ".jpg";
        cb(null, `${randomUUID()}${ext}`);
      },
    }),
    limits: { fileSize: 8 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (!file.mimetype.startsWith("image/")) {
        return cb(ApiError.badRequest("Only image files are allowed"));
      }
      cb(null, true);
    },
  }).single("image");
}
