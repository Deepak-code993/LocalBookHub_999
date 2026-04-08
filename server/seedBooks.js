import { Book } from "./models/Book.js";

const defaultBooks = [
  {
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
  },
  {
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
  },
  {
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
  },
];

export const seedDefaultBooksIfEmpty = async () => {
  const count = await Book.countDocuments();
  if (count > 0) return;
  await Book.insertMany(defaultBooks);
};
