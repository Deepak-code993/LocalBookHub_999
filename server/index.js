import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { Book } from "./models/Book.js";
import { User } from "./models/User.js";
import { seedDefaultBooksIfEmpty } from "./seedBooks.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 4000);
const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/localbookhub";
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";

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
});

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
    const update = {
      coords: normalizeCoords(coords),
    };

    if (typeof location === "string") {
      update.location = location.trim();
    }

    const user = await User.findOneAndUpdate({ username: normalizedUsername }, update, {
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

app.get("/api/books", async (req, res) => {
  try {
    const { type, sellerName, status } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (sellerName) filter.sellerName = sellerName;
    if (status) filter.status = status;

    const books = await Book.find(filter).sort({ createdAt: -1 });
    res.json({ books });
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
    res.json({ book });
  } catch {
    res.status(404).json({ message: "Book not found" });
  }
});

app.post("/api/books", async (req, res) => {
  try {
    const book = await Book.create({
      ...req.body,
      status: "available",
      shortlistedBy: [],
    });
    res.status(201).json({ book });
  } catch (error) {
    res.status(400).json({ message: error.message || "Unable to create book listing" });
  }
});

app.patch("/api/books/:bookId/buy", async (req, res) => {
  try {
    const { buyerName } = req.body;
    if (!buyerName) {
      res.status(400).json({ message: "buyerName is required" });
      return;
    }

    const book = await Book.findByIdAndUpdate(
      req.params.bookId,
      { status: "sold", buyerName },
      { new: true }
    );

    if (!book) {
      res.status(404).json({ message: "Book not found" });
      return;
    }

    res.json({ book });
  } catch (error) {
    res.status(400).json({ message: error.message || "Unable to complete buy operation" });
  }
});

app.patch("/api/books/:bookId/shortlist", async (req, res) => {
  try {
    const { username } = req.body;
    if (!username) {
      res.status(400).json({ message: "username is required" });
      return;
    }

    const book = await Book.findById(req.params.bookId);
    if (!book) {
      res.status(404).json({ message: "Book not found" });
      return;
    }

    const hasUser = book.shortlistedBy.includes(username);
    if (hasUser) {
      book.shortlistedBy = book.shortlistedBy.filter((name) => name !== username);
    } else {
      book.shortlistedBy.push(username);
    }

    await book.save();
    res.json({ book });
  } catch (error) {
    res.status(400).json({ message: error.message || "Unable to update shortlist" });
  }
});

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
    await seedDefaultBooksIfEmpty();
    const count = await Book.countDocuments();
    res.json({ ok: true, count });
  } catch (error) {
    res.status(500).json({ message: error.message || "Unable to reset test data" });
  }
});

const start = async () => {
  try {
    await mongoose.connect(mongoUri);
    await seedDefaultBooksIfEmpty();
    app.listen(port, () => {
      console.log(`API listening at http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Failed to start backend:", error.message);
    process.exit(1);
  }
};

start();
