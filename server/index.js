import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { Book } from "./models/Book.js";
import { User } from "./models/User.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 4000);
const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/localbookhub";
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const ADMIN_USERNAME = String(process.env.ADMIN_USERNAME || "deepak").trim().toLowerCase();
const ADMIN_PASSWORD = String(process.env.ADMIN_PASSWORD || "Aot123");

app.use(cors({ origin: clientOrigin }));
app.use(express.json({ limit: "10mb" }));

const normalizeCoords = (coords) => {
  if (!coords) return { lat: null, lng: null };

  const lat = Number(coords.lat);
  const lng = Number(coords.lng);
  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return { lat: null, lng: null };
  }

  return { lat, lng };
};

const serializeUser = (user) => ({
  username: user.username,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
  location: user.location,
  coords: normalizeCoords(user.coords),
  banned: Boolean(user.banned),
});

const serializeBook = (book, seller = null) => {
  const sellerCoords = seller?.coords ? normalizeCoords(seller.coords) : normalizeCoords(book.coords);
  const hasSellerCoords = sellerCoords.lat != null && sellerCoords.lng != null;

  return {
    ...book.toObject(),
    exactLocation: seller?.location || book.exactLocation,
    coords: hasSellerCoords ? sellerCoords : normalizeCoords(book.coords),
  };
};

const attachSellerDataToBooks = async (books) => {
  const sellerNames = [...new Set(books.map((book) => (book.sellerName || "").trim().toLowerCase()).filter(Boolean))];
  if (sellerNames.length === 0) return books.map((book) => serializeBook(book));

  const sellers = await User.find({ username: { $in: sellerNames } });
  const sellerMap = new Map(
    sellers.map((seller) => [String(seller.username).trim().toLowerCase(), seller])
  );

  return books.map((book) =>
    serializeBook(book, sellerMap.get((book.sellerName || "").trim().toLowerCase()) || null)
  );
};

const syncSellerLocationFromBook = async (bookLike) => {
  const sellerName = (bookLike?.sellerName || "").trim().toLowerCase();
  if (!sellerName) return null;

  const nextUpdate = {};
  if (typeof bookLike.exactLocation === "string" && bookLike.exactLocation.trim()) {
    nextUpdate.location = bookLike.exactLocation.trim();
  }

  const normalizedCoords = normalizeCoords(bookLike.coords);
  if (normalizedCoords.lat != null && normalizedCoords.lng != null) {
    nextUpdate.coords = normalizedCoords;
  }

  if (Object.keys(nextUpdate).length === 0) {
    return User.findOne({ username: sellerName });
  }

  return User.findOneAndUpdate({ username: sellerName }, nextUpdate, {
    new: true,
  });
};

const getUserStats = async (username) => {
  const normalizedUsername = String(username || "").trim().toLowerCase();
  if (!normalizedUsername) {
    return { listed: 0, bought: 0, donated: 0, sold: 0 };
  }

  const [listed, bought, donated, sold] = await Promise.all([
    Book.countDocuments({ sellerName: normalizedUsername }),
    Book.countDocuments({ buyerName: normalizedUsername }),
    Book.countDocuments({ sellerName: normalizedUsername, type: "donate" }),
    Book.countDocuments({ sellerName: normalizedUsername, type: "sell", status: "sold" }),
  ]);

  return { listed, bought, donated, sold };
};

const getActiveUserOrReject = async (username, res, actionLabel = "continue") => {
  const normalizedUsername = String(username || "").trim().toLowerCase();
  if (!normalizedUsername) {
    res.status(400).json({ message: "username is required" });
    return null;
  }

  const user = await User.findOne({ username: normalizedUsername });
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return null;
  }

  if (user.banned) {
    res.status(403).json({ message: `This account is restricted and cannot ${actionLabel}` });
    return null;
  }

  return user;
};

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/users/register", async (req, res) => {
  try {
    const { username, fullName, email, password, phone, location, coords } = req.body;

    if (!username || !email || !password) {
      res.status(400).json({ message: "username, email, and password are required" });
      return;
    }

    const normalizedUsername = String(username).trim().toLowerCase();
    const normalizedEmail = String(email).trim().toLowerCase();

    const existing = await User.findOne({
      $or: [{ username: normalizedUsername }, { email: normalizedEmail }],
    });
    if (existing) {
      res.status(409).json({ message: "Username or email already exists" });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: normalizedUsername,
      fullName: fullName || username,
      email: normalizedEmail,
      passwordHash,
      phone: phone || "",
      location: location || "",
      coords: normalizeCoords(coords),
    });

    res.status(201).json({
      user: serializeUser(user),
    });
  } catch (error) {
    res.status(400).json({ message: error.message || "Unable to register user" });
  }
});

app.post("/api/users/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      res.status(400).json({ message: "username and password are required" });
      return;
    }

    const normalizedUsername = String(username).trim().toLowerCase();
    const user = await User.findOne({ username: normalizedUsername });
    if (!user) {
      res.status(401).json({ message: "Invalid username or password" });
      return;
    }

    if (user.banned) {
      res.status(403).json({ message: "This account has been restricted. Please contact an admin." });
      return;
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      res.status(401).json({ message: "Invalid username or password" });
      return;
    }

    res.json({
      user: serializeUser(user),
    });
  } catch (error) {
    res.status(400).json({ message: error.message || "Unable to login user" });
  }
});

app.get("/api/users/:username", async (req, res) => {
  try {
    const user = await User.findOne({ username: String(req.params.username).toLowerCase() });
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.json({
      user: serializeUser(user),
    });
  } catch (error) {
    res.status(400).json({ message: error.message || "Unable to fetch user profile" });
  }
});

app.patch("/api/users/:username/location", async (req, res) => {
  try {
    const { location, coords } = req.body;
    const normalizedUsername = String(req.params.username).trim().toLowerCase();
    const activeUser = await getActiveUserOrReject(normalizedUsername, res, "update location");
    if (!activeUser) return;
    const update = {
      coords: normalizeCoords(coords),
    };

    if (typeof location === "string") {
      update.location = location.trim();
    }

    const user = await User.findOneAndUpdate({ username: activeUser.username }, update, {
      new: true,
    });

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.json({ user: serializeUser(user) });
  } catch (error) {
    res.status(400).json({ message: error.message || "Unable to update location" });
  }
});

app.patch("/api/users/:username/profile", async (req, res) => {
  try {
    const { fullName, email, phone, location } = req.body;
    const normalizedUsername = String(req.params.username).trim().toLowerCase();
    const activeUser = await getActiveUserOrReject(normalizedUsername, res, "update profile");
    if (!activeUser) return;

    const update = {};
    if (typeof fullName === "string") {
      update.fullName = fullName.trim();
    }
    if (typeof email === "string") {
      update.email = email.trim().toLowerCase();
    }
    if (typeof phone === "string") {
      update.phone = phone.trim();
    }
    if (typeof location === "string") {
      update.location = location.trim();
    }

    const user = await User.findOneAndUpdate({ username: activeUser.username }, update, {
      new: true,
    });

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.json({ user: serializeUser(user) });
  } catch (error) {
    res.status(400).json({ message: error.message || "Unable to update profile" });
  }
});

app.get("/api/books", async (req, res) => {
  try {
    const { type, sellerName, status } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (sellerName) filter.sellerName = sellerName;
    if (status) filter.status = status;

    const books = await Book.find(filter).sort({ createdAt: -1 });
    res.json({ books: await attachSellerDataToBooks(books) });
  } catch (error) {
    res.status(500).json({ message: error.message || "Unable to fetch books" });
  }
});

app.get("/api/books/:bookId", async (req, res) => {
  try {
    const book = await Book.findById(req.params.bookId);
    if (!book) {
      res.status(404).json({ message: "Book not found" });
      return;
    }
    const seller = await User.findOne({ username: (book.sellerName || "").trim().toLowerCase() });
    res.json({ book: serializeBook(book, seller) });
  } catch {
    res.status(404).json({ message: "Book not found" });
  }
});

app.post("/api/books", async (req, res) => {
  try {
    const seller = await getActiveUserOrReject(req.body.sellerName, res, "create listings");
    if (!seller) return;

    const book = await Book.create({
      ...req.body,
      sellerName: seller.username,
      status: "available",
      shortlistedBy: [],
    });
    const syncedSeller = await syncSellerLocationFromBook(book);
    res.status(201).json({ book: serializeBook(book, syncedSeller) });
  } catch (error) {
    res.status(400).json({ message: error.message || "Unable to create book listing" });
  }
});

app.patch("/api/books/:bookId", async (req, res) => {
  try {
    const { editorName, ...updates } = req.body;
    if (!editorName) {
      res.status(400).json({ message: "editorName is required" });
      return;
    }

    const book = await Book.findById(req.params.bookId);
    if (!book) {
      res.status(404).json({ message: "Book not found" });
      return;
    }

    if ((book.sellerName || "").trim().toLowerCase() !== String(editorName).trim().toLowerCase()) {
      res.status(403).json({ message: "Only the seller can edit this listing" });
      return;
    }

    const activeSeller = await getActiveUserOrReject(editorName, res, "edit listings");
    if (!activeSeller) return;

    const allowedUpdates = {
      name: typeof updates.name === "string" ? updates.name.trim() : book.name,
      image: typeof updates.image === "string" ? updates.image : book.image,
      category: ["Fiction", "Non-Fiction", "Science", "Literature", "Others"].includes(updates.category) ? updates.category : book.category,
      type: updates.type === "donate" ? "donate" : "sell",
      condition: updates.condition || book.condition,
      price:
        updates.type === "donate"
          ? 0
          : typeof updates.price === "number" && !Number.isNaN(updates.price)
            ? updates.price
            : book.price,
      description: typeof updates.description === "string" ? updates.description : book.description,
      exactLocation: typeof updates.exactLocation === "string" ? updates.exactLocation.trim() : book.exactLocation,
      coords: updates.coords ? normalizeCoords(updates.coords) : book.coords,
      sellerPhone: typeof updates.sellerPhone === "string" ? updates.sellerPhone.trim() : book.sellerPhone,
      sellerEmail: typeof updates.sellerEmail === "string" ? updates.sellerEmail.trim() : book.sellerEmail,
    };

    const updatedBook = await Book.findByIdAndUpdate(req.params.bookId, allowedUpdates, {
      new: true,
      runValidators: true,
    });

    const seller = await syncSellerLocationFromBook(updatedBook);
    res.json({ book: serializeBook(updatedBook, seller || activeSeller) });
  } catch (error) {
    res.status(400).json({ message: error.message || "Unable to update book listing" });
  }
});

app.patch("/api/books/:bookId/buy", async (req, res) => {
  try {
    const { buyerName } = req.body;
    const activeBuyer = await getActiveUserOrReject(buyerName, res, "buy books");
    if (!activeBuyer) return;

    const book = await Book.findByIdAndUpdate(
      req.params.bookId,
      { status: "sold", buyerName: activeBuyer.username },
      { new: true }
    );

    if (!book) {
      res.status(404).json({ message: "Book not found" });
      return;
    }

    const seller = await User.findOne({ username: (book.sellerName || "").trim().toLowerCase() });
    res.json({ book: serializeBook(book, seller) });
  } catch (error) {
    res.status(400).json({ message: error.message || "Unable to complete buy operation" });
  }
});

app.patch("/api/books/:bookId/shortlist", async (req, res) => {
  try {
    const { username } = req.body;
    const activeUser = await getActiveUserOrReject(username, res, "manage shortlist");
    if (!activeUser) return;

    const book = await Book.findById(req.params.bookId);
    if (!book) {
      res.status(404).json({ message: "Book not found" });
      return;
    }

    const hasUser = book.shortlistedBy.includes(activeUser.username);
    if (hasUser) {
      book.shortlistedBy = book.shortlistedBy.filter((name) => name !== activeUser.username);
    } else {
      book.shortlistedBy.push(activeUser.username);
    }

    await book.save();
    const seller = await User.findOne({ username: (book.sellerName || "").trim().toLowerCase() });
    res.json({ book: serializeBook(book, seller) });
  } catch (error) {
    res.status(400).json({ message: error.message || "Unable to update shortlist" });
  }
});

// ─── Admin Endpoints ───────────────────────────────────────────

const verifyAdmin = (req, res) => {
  const adminToken = req.headers["x-admin-token"];
  if (adminToken !== ADMIN_USERNAME) {
    res.status(403).json({ message: "Forbidden: admin access only" });
    return false;
  }
  return true;
};

app.post("/api/admin/login", async (req, res) => {
  try {
    const normalizedUsername = String(req.body?.username || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!normalizedUsername || !password) {
      res.status(400).json({ message: "username and password are required" });
      return;
    }

    if (normalizedUsername !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
      res.status(401).json({ message: "Invalid admin credentials" });
      return;
    }

    res.json({
      admin: {
        username: ADMIN_USERNAME,
      },
      token: ADMIN_USERNAME,
    });
  } catch (error) {
    res.status(400).json({ message: error.message || "Unable to login admin" });
  }
});

// Get all users (admin)
app.get("/api/admin/users", async (req, res) => {
  try {
    if (!verifyAdmin(req, res)) return;
    const users = await User.find({}).sort({ createdAt: -1 });
    const usersWithStats = await Promise.all(
      users.map(async (u) => ({
        username: u.username,
        fullName: u.fullName,
        email: u.email,
        phone: u.phone,
        location: u.location,
        banned: u.banned || false,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
        stats: await getUserStats(u.username),
      }))
    );
    res.json({
      users: usersWithStats,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || "Unable to fetch users" });
  }
});

app.get("/api/admin/books", async (req, res) => {
  try {
    if (!verifyAdmin(req, res)) return;
    const books = await Book.find({}).sort({ createdAt: -1 });
    res.json({ books: await attachSellerDataToBooks(books) });
  } catch (error) {
    res.status(500).json({ message: error.message || "Unable to fetch admin books" });
  }
});

// Ban / unban a user (admin)
app.patch("/api/admin/users/:username/ban", async (req, res) => {
  try {
    if (!verifyAdmin(req, res)) return;
    const { banned } = req.body;
    const username = String(req.params.username).trim().toLowerCase();
    const user = await User.findOneAndUpdate(
      { username },
      { banned: Boolean(banned) },
      { new: true }
    );
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    res.json({ ok: true, username: user.username, banned: user.banned });
  } catch (error) {
    res.status(400).json({ message: error.message || "Unable to update user" });
  }
});

// Delete a user (admin)
app.delete("/api/admin/users/:username", async (req, res) => {
  try {
    if (!verifyAdmin(req, res)) return;
    const username = String(req.params.username).trim().toLowerCase();
    const shouldDeleteBooks = String(req.query.deleteBooks || "").toLowerCase() === "true";
    const user = await User.findOneAndDelete({ username });
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    let deletedBooks = 0;
    if (shouldDeleteBooks) {
      const result = await Book.deleteMany({ sellerName: username });
      deletedBooks = result.deletedCount || 0;
    }
    res.json({ ok: true, deleted: username, deletedBooks });
  } catch (error) {
    res.status(400).json({ message: error.message || "Unable to delete user" });
  }
});

// Delete a book (admin)
app.delete("/api/admin/books/:bookId", async (req, res) => {
  try {
    if (!verifyAdmin(req, res)) return;
    const book = await Book.findByIdAndDelete(req.params.bookId);
    if (!book) {
      res.status(404).json({ message: "Book not found" });
      return;
    }
    res.json({ ok: true, deleted: req.params.bookId });
  } catch (error) {
    res.status(400).json({ message: error.message || "Unable to delete book" });
  }
});

// ─── End Admin Endpoints ────────────────────────────────────────

app.post("/api/admin/reset", async (req, res) => {
  try {
    const configuredToken = process.env.ADMIN_RESET_TOKEN || "";
    if (configuredToken) {
      const requestToken = req.headers["x-reset-token"];
      if (requestToken !== configuredToken) {
        res.status(401).json({ message: "Invalid reset token" });
        return;
      }
    }

    await Book.deleteMany({});
    const count = await Book.countDocuments();
    res.json({ ok: true, count });
  } catch (error) {
    res.status(500).json({ message: error.message || "Unable to reset test data" });
  }
});

const start = async () => {
  try {
    await mongoose.connect(mongoUri);
    app.listen(port, () => {
      console.log(`API listening at http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Failed to start backend:", error.message);
    process.exit(1);
  }
};

start();
