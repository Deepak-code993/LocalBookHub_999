const API_BASE = import.meta.env.VITE_API_URL || "/api";
const ADMIN_TOKEN_KEY = "adminToken";
const ADMIN_SESSION_KEY = "adminAuthed";
const ADMIN_USER_KEY = "adminUsername";

const parseJsonSafely = async (response) => {
  const text = await response.text();
  if (!text) return { json: null, text: "" };
  try {
    return { json: JSON.parse(text), text };
  } catch {
    return { json: null, text };
  }
};

const request = async (path, options = {}) => {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, options);
  } catch (error) {
    throw new Error(
      error?.message?.includes("Failed to fetch")
        ? "Unable to reach backend server. Start it with: npm run backend"
        : error?.message || "Unable to reach backend server. Start it with: npm run backend"
    );
  }
  const { json, text } = await parseJsonSafely(response);
  if (!response.ok) {
    const fallbackMessage = text
      ? `Request failed (${response.status}): ${text.slice(0, 120)}`
      : `Request failed with status ${response.status}`;
    throw new Error(json?.message || fallbackMessage);
  }
  return json;
};

const getAdminHeaders = () => {
  const adminToken = sessionStorage.getItem(ADMIN_TOKEN_KEY) || localStorage.getItem(ADMIN_TOKEN_KEY) || "";
  return adminToken ? { "x-admin-token": adminToken } : {};
};

const adminRequest = async (path, options = {}) => {
  return request(path, {
    ...options,
    headers: {
      ...(options.headers || {}),
      ...getAdminHeaders(),
    },
  });
};

export const registerUser = async (payload) => {
  const data = await request("/users/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return data.user;
};

export const loginUser = async (payload) => {
  const data = await request("/users/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return data.user;
};

export const loginAdmin = async ({ username, password }) => {
  const data = await request("/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
  sessionStorage.setItem(ADMIN_TOKEN_KEY, data.token);
  sessionStorage.setItem(ADMIN_USER_KEY, data.admin.username);
  localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
  localStorage.setItem(ADMIN_USER_KEY, data.admin.username);

  return data.admin;
};

export const logoutAdmin = () => {
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
  sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  sessionStorage.removeItem(ADMIN_USER_KEY);
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_USER_KEY);
};

export const isAdminAuthenticated = () => sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";

export const getAdminIdentity = () =>
  sessionStorage.getItem(ADMIN_USER_KEY) || localStorage.getItem(ADMIN_USER_KEY) || "";

export const getUserProfile = async (username) => {
  const data = await request(`/users/${encodeURIComponent(username)}`);
  return data.user;
};

export const updateUserLocation = async (username, payload) => {
  const data = await request(`/users/${encodeURIComponent(username)}/location`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return data.user;
};

export const updateUserProfile = async (username, payload) => {
  const data = await request(`/users/${encodeURIComponent(username)}/profile`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return data.user;
};

export const getAdminUsers = async () => {
  const data = await adminRequest("/admin/users");
  return data?.users || [];
};

export const getAdminBooks = async () => {
  const data = await adminRequest("/admin/books");
  return data?.books || [];
};

export const setAdminUserBan = async (username, banned) => {
  const data = await adminRequest(`/admin/users/${encodeURIComponent(username)}/ban`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ banned }),
  });
  return data;
};

export const deleteAdminUser = async (username, deleteBooks = false) => {
  const suffix = deleteBooks ? "?deleteBooks=true" : "";
  const data = await adminRequest(`/admin/users/${encodeURIComponent(username)}${suffix}`, {
    method: "DELETE",
  });
  return data;
};

export const deleteAdminBook = async (bookId) => {
  const data = await adminRequest(`/admin/books/${encodeURIComponent(bookId)}`, {
    method: "DELETE",
  });
  return data;
};
