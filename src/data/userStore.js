const API_BASE = import.meta.env.VITE_API_URL || "/api";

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
