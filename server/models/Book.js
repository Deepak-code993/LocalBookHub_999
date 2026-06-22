import mongoose from "mongoose";

const coordsSchema = new mongoose.Schema(
  {
    lat: { type: Number, default: null },
    lng: { type: Number, default: null },
  },
  { _id: false }
);

const bookSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    image: { type: String, default: "" },
    category: { type: String, enum: ["Fiction", "Non-Fiction", "Science", "Literature", "Others"], default: "Others" },
    condition: { type: String, enum: ["new", "good", "average", "bad"], default: "good" },
    price: { type: Number, default: 0, min: 0 },
    type: { type: String, enum: ["sell", "donate"], default: "sell" },
    description: { type: String, default: "" },
    exactLocation: { type: String, default: "" },
    coords: { type: coordsSchema, default: () => ({ lat: null, lng: null }) },
    sellerName: { type: String, required: true, trim: true },
    sellerPhone: { type: String, required: true, trim: true },
    sellerEmail: { type: String, default: "", trim: true },
    status: { type: String, enum: ["available", "sold"], default: "available" },
    buyerName: { type: String, default: "" },
    shortlistedBy: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const Book = mongoose.model("Book", bookSchema);
