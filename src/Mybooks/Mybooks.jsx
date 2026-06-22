import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TopNavbar from "../Home/Topnavbar";
import { getAllBooks } from "../data/bookStore";
import "./Mybook.css";

const MyBooks = () => {
  const [activeTab, setActiveTab] = useState("all");
  const [allBooks, setAllBooks] = useState([]);
  const username = localStorage.getItem("username") || "";

  useEffect(() => {
    let isMounted = true;
    getAllBooks()
      .then((items) => {
        if (isMounted) setAllBooks(items);
      })
      .catch(() => {
        if (isMounted) setAllBooks([]);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const myListings = allBooks.filter(
    (book) => (book.sellerName || "").toLowerCase() === username.toLowerCase()
  );

  const myBought = allBooks.filter(
    (book) => (book.buyerName || "").toLowerCase() === username.toLowerCase()
  );
  const myShortlisted = allBooks.filter((book) =>
    (book.shortlistedBy || []).includes(username)
  );

  const booksData = {
    all: [...myListings, ...myShortlisted],
    bought: myBought,
    shortlisted: myShortlisted,
    sold: myListings.filter((book) => book.type === "sell"),
    donate: myListings.filter((book) => book.type === "donate"),
    received: myBought.filter((book) => Number(book.price) === 0 || book.type === "donate"),
  };

  return (
    <div className="mybooks-page">
      <TopNavbar />

      <h2 className="page-title">My Books</h2>

      <div className="tabs">
        <button onClick={() => setActiveTab("all")} className={activeTab === "all" ? "active" : ""}>All Listings</button>
        <button onClick={() => setActiveTab("bought")} className={activeTab === "bought" ? "active" : ""}>Bought</button>
        <button onClick={() => setActiveTab("shortlisted")} className={activeTab === "shortlisted" ? "active" : ""}>Shortlisted</button>
        <button onClick={() => setActiveTab("sold")} className={activeTab === "sold" ? "active" : ""}>Sold</button>
        <button onClick={() => setActiveTab("donate")} className={activeTab === "donate" ? "active" : ""}>Donate</button>
        <button onClick={() => setActiveTab("received")} className={activeTab === "received" ? "active" : ""}>Received</button>
      </div>

      <div className="books-grid">
        {booksData[activeTab].length === 0 ? (
          <div className="empty-state">
            No books yet in this section.
          </div>
        ) : (
          booksData[activeTab].map((book) => (
            <Link
              key={book.id}
              className="mybook-card"
              to={`/book/${book.id}`}
              state={activeTab === "shortlisted" ? { shortlistOwner: username } : undefined}
            >
              {book.image ? (
                <div className="mybook-image-wrap">
                  <img src={book.image} alt={book.name} />
                </div>
              ) : (
                <div className="mybook-image-wrap mybook-image-placeholder">
                  <span>{(book.name || "Book").slice(0, 1).toUpperCase()}</span>
                </div>
              )}
              <h4>{book.name}</h4>
              <p>{book.price > 0 ? `INR ${book.price}` : "Donated"}</p>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default MyBooks;
