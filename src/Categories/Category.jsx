import { useEffect, useState } from "react";
import TopNavbar from "../Home/Topnavbar";
import { Link } from "react-router-dom";
import { getAllBooks } from "../data/bookStore";
import { calculateDistanceKm } from "../utils/distance";
import { getStoredUserCoords, USER_COORDS_UPDATED_EVENT } from "../utils/userCoords";
import "./Category.css";

const categories = [
  "Fiction",
  "Non-Fiction",
  "Science",
  "Literature",
  "Others",
];

const Category = () => {
  const [books, setBooks] = useState([]);
  const [userCoords, setUserCoords] = useState(getStoredUserCoords());
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  useEffect(() => {
    let isMounted = true;
    getAllBooks().then((items) => {
      if (isMounted) setBooks(items);
    });
    return () => {
      isMounted = false;
    };
  }, []);
 
  useEffect(() => {
    const syncCoords = () => setUserCoords(getStoredUserCoords());
    window.addEventListener(USER_COORDS_UPDATED_EVENT, syncCoords);
    window.addEventListener("storage", syncCoords);
    return () => {
      window.removeEventListener(USER_COORDS_UPDATED_EVENT, syncCoords);
      window.removeEventListener("storage", syncCoords);
    };
  }, []);

  const getDistanceLabel = (bookCoords) => {
    const distanceKm = calculateDistanceKm(userCoords, bookCoords);
    if (distanceKm == null) return "Location needed";
    return `${distanceKm.toFixed(1)} km away`;
  };

  const getSortedBooks = (category) =>
    books
      .filter((book) => {
        const description = `${book.description || ""} ${book.name || ""}`.toLowerCase();
        return category === "Others" || description.includes(category.toLowerCase());
      })
      .sort((left, right) => {
        const leftDistance = calculateDistanceKm(userCoords, left.coords);
        const rightDistance = calculateDistanceKm(userCoords, right.coords);

        if (leftDistance == null && rightDistance == null) return 0;
        if (leftDistance == null) return 1;
        if (rightDistance == null) return -1;
        return leftDistance - rightDistance;
      })
      .slice(0, 7);

  return (
    <div className="category-page">
      <TopNavbar />

      <h2 className="page-title">Categories</h2>
      {!isLoggedIn && (
        <p className="browse-note">
          Browse all books without signing up. We only ask for an account when you want to buy, sell, or manage your shelf.
        </p>
      )}

      {categories.map((category, index) => (
        <div key={index} className="shelf-section">
          <div className="shelf-header">
            <h3>{category}</h3>
            <button className="see-all-btn">See All</button>
          </div>

          <div className="shelf-row">
            {getSortedBooks(category).map((book) => (
              <Link className="shelf-book-card" key={book.id} to={`/book/${book.id}`}>
                <img
                  src={book.image}
                  alt={book.name}
                />
                <p className="book-name">{book.name}</p>
                <p className="book-price">
                  {Number(book.price) > 0 ? `INR ${book.price}` : "Free"}
                </p>
                <p className="book-distance">{getDistanceLabel(book.coords)}</p>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Category;
