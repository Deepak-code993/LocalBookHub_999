import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllBooks } from "../data/bookStore";
import { calculateDistanceKm } from "../utils/distance";
import { getStoredUserCoords, USER_COORDS_UPDATED_EVENT } from "../utils/userCoords";

const BookRow = ({ title, query = "" }) => {
  const [books, setBooks] = useState([]);
  const [userCoords, setUserCoords] = useState(getStoredUserCoords());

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

  const normalizedQuery = query.trim().toLowerCase();
  const filteredBooks = normalizedQuery
    ? books.filter((book) => {
        const haystack = `${book.name || ""} ${book.type || ""} ${book.description || ""}`.toLowerCase();
        return haystack.includes(normalizedQuery);
      })
    : books;
  const sortedBooks = [...filteredBooks].sort((left, right) => {
    const leftDistance = calculateDistanceKm(userCoords, left.coords);
    const rightDistance = calculateDistanceKm(userCoords, right.coords);

    if (leftDistance == null && rightDistance == null) return 0;
    if (leftDistance == null) return 1;
    if (rightDistance == null) return -1;
    return leftDistance - rightDistance;
  });

  return (
    <div className="book-row-section">
      <h3>
        {title}
        {normalizedQuery ? ` (${filteredBooks.length})` : ""}
      </h3>

      <div className="book-row">
        {sortedBooks.map((book) => (
          <Link className="book-card" key={book.id} to={`/book/${book.id}`}>
            <img src={book.image} alt={book.name} />

            <div className="book-info">
              <div className="price-distance">
                <span className="book-price">
                  {Number(book.price) > 0 ? `INR ${book.price}` : "Free"}
                </span>
                <span className="book-distance">{getDistanceLabel(book.coords)}</span>
              </div>

              <p className="book-name">{book.name}</p>
            </div>
          </Link>
        ))}
      </div>

      {normalizedQuery && sortedBooks.length === 0 && (
        <div className="empty-search-state">No books found for "{query}".</div>
      )}
    </div>
  );
};

export default BookRow;
