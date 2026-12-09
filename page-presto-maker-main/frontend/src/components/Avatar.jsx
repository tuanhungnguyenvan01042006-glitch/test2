import { fileUrl } from "../api/client.js";

export function Avatar({ user, size = "" }) {
  const initials = (user?.full_name || user?.username || "?").slice(0, 2).toUpperCase();
  const src = fileUrl(user?.avatar_path);
  if (src) return <img className={`avatar ${size}`} src={src} alt={user?.username || "avatar"} />;
  return <span className={`avatar ${size}`}>{initials}</span>;
}
