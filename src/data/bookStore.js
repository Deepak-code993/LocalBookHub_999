const API_BASE = import.meta.env.VITE_API_URL || "/api";

const defaultBooks = [
  {
    _id: "seed-1",
    name: "Padartha Vijnanam",
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794",
    condition: "good",
    price: 400,
    type: "sell",
    description: "Useful physics reference with solved examples.",
    exactLocation: "Mysore, Karnataka",
    coords: { lat: 12.3037, lng: 76.6548 },
    sellerName: "Akhil",
    sellerPhone: "9876543210",
    sellerEmail: "akhil@example.com",
    status: "available",
    shortlistedBy: [],
  },
  {
    _id: "seed-2",
    name: "Ganita Prakash",
    image: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d",
    condition: "average",
    price: 60,
    type: "sell",
    description: "Math practice book for school-level preparation.",
    exactLocation: "Mysore, Karnataka",
    coords: { lat: 12.3072, lng: 76.6475 },
    sellerName: "Pooja",
    sellerPhone: "9988776655",
    sellerEmail: "pooja@example.com",
    status: "available",
    shortlistedBy: [],
  },
  {
    _id: "seed-3",
    name: "Curious Science",
    image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f",
    condition: "new",
    price: 0,
    type: "donate",
    description: "Conceptual science guide in excellent condition.",
    exactLocation: "Mysore, Karnataka",
    coords: { lat: 12.2976, lng: 76.6394 },
    sellerName: "Rahul",
    sellerPhone: "9123456780",
    sellerEmail: "rahul@example.com",
    status: "available",
    shortlistedBy: [],
  },
  {
    _id: "seed-4",
    name: "Physics Basics",
    image: "https://images.unsplash.com/photo-1519681393784-d120267933ba",
    condition: "good",
    price: 120,
    type: "sell",
    description: "Basics of mechanics and thermodynamics.",
    exactLocation: "Mysore, Karnataka",
    coords: { lat: 12.3142, lng: 76.6188 },
    sellerName: "Sneha",
    sellerPhone: "9345671200",
    sellerEmail: "sneha@example.com",
    status: "available",
    shortlistedBy: [],
  },
  {
    _id: "seed-5",
    name: "Math Concepts",
    image: "https://images.unsplash.com/photo-1516979187457-637abb4f9353",
    condition: "good",
    price: 90,
    type: "sell",
    description: "Compact concept notes and quick formulas.",
    exactLocation: "Mysore, Karnataka",
    coords: { lat: 12.2892, lng: 76.6551 },
    sellerName: "Vikram",
    sellerPhone: "9012345678",
    sellerEmail: "vikram@example.com",
    status: "available",
    shortlistedBy: [],
  },
];

const withIdAlias = (book) => ({
  ...book,
  id: book.id || book._id,
});

const parseJsonSafely = async (response) => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const request = async (path, options = {}) => {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, options);
  } catch {
    throw new Error("Unable to reach backend server. Start it with: npm run backend");
  }

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    const message = data?.message || "Request failed";
    throw new Error(message);
  }

  return data;
};

export const getAllBooks = async () => {
  try {
    const data = await request("/books");
    return (data?.books || []).map(withIdAlias);
  } catch {
    return defaultBooks.map(withIdAlias);
  }
};

export const getBookById = async (bookId) => {
  try {
    const data = await request(`/books/${bookId}`);
    return data?.book ? withIdAlias(data.book) : null;
  } catch {
    const fallback = defaultBooks.find((book) => String(book._id) === String(bookId));
    return fallback ? withIdAlias(fallback) : null;
  }
};

export const saveBookListing = async (listing) => {
  const data = await request("/books", {
    method: "POST",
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

export const resetTestData = async () => {
  const token = import.meta.env.VITE_RESET_TOKEN || "";
  const headers = {};
  if (token) headers["x-reset-token"] = token;

  return request("/admin/reset", {
    method: "POST",
    headers,
  });
};
