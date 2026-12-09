import { api } from "./client.js";

export const authApi = {
  register: (payload) => api.post("/auth/register", payload),
  login: (payload) => api.post("/auth/login", payload),
  me: () => api.get("/auth/me"),
};

export const profileApi = {
  update: (payload) => api.put("/profile", payload),
  uploadAvatar: (file) => {
    const form = new FormData();
    form.append("image", file);
    return api.upload("/profile/avatar", form);
  },
};

export const coupleApi = {
  search: (term) => api.get(`/couple/search?q=${encodeURIComponent(term)}`),
  sendRequest: (receiverId) => api.post("/couple/requests", { receiver_id: receiverId }),
  received: () => api.get("/couple/requests/received"),
  sent: () => api.get("/couple/requests/sent"),
  updateRequest: (id, status) => api.patch(`/couple/requests/${id}`, { status }),
  breakUp: () => api.post("/couple/break-up"),
};

export const todoApi = {
  list: () => api.get("/todos"),
  create: (payload) => api.post("/todos", payload),
  update: (id, payload) => api.put(`/todos/${id}`, payload),
  remove: (id) => api.del(`/todos/${id}`),
};

export const memoryApi = {
  list: () => api.get("/memories"),
  create: ({ file, caption, memory_date, location }) => {
    const form = new FormData();
    form.append("image", file);
    if (caption) form.append("caption", caption);
    if (memory_date) form.append("memory_date", memory_date);
    if (location) form.append("location", location);
    return api.upload("/memories", form);
  },
  remove: (id) => api.del(`/memories/${id}`),
};
