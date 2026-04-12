const API_BASE = import.meta.env.VITE_API_URL || "/api";

const withIdAlias = (book) => ({
  ...book,
  id: book.id || book._id,
});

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
  } catch {
    throw new Error("Unable to reach backend server. Start it with: npm run backend");
  }

  const { json, text } = await parseJsonSafely(response);

  if (!response.ok) {
    const message =
      json?.message ||
      (text
        ? `Request failed (${response.status}): ${text.slice(0, 120)}`
        : `Request failed with status ${response.status}`);
    throw new Error(message);
  }

  return json;
};

export const getAllBooks = async () => {
  const data = await request("/books");
  return (data?.books || []).map(withIdAlias);
};

export const getBookById = async (bookId) => {
  const data = await request(`/books/${bookId}`);
  return data?.book ? withIdAlias(data.book) : null;
};

export const saveBookListing = async (listing) => {
  const data = await request("/books", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(listing),
  });
  return withIdAlias(data.book);
};

export const updateBookListing = async (bookId, listing) => {
  const data = await request(`/books/${bookId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(listing),
  });
  return withIdAlias(data.book);
};

export const buyBook = async (bookId, buyerName) => {
  const data = await request(`/books/${bookId}/buy`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ buyerName }),
  });
  return withIdAlias(data.book);
};

export const toggleShortlistBook = async (bookId, username) => {
  const data = await request(`/books/${bookId}/shortlist`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username }),
  });
  return withIdAlias(data.book);
};

