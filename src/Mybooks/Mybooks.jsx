import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TopNavbar from "../Home/Topnavbar";
import { getAllBooks, resetTestData } from "../data/bookStore";
import "./Mybook.css";

const MyBooks = () => {
  const [activeTab, setActiveTab] = useState("all");
  const [allBooks, setAllBooks] = useState([]);
  const [isResetting, setIsResetting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const username = localStorage.getItem("username") || "";

  useEffect(() => {
    let isMounted = true;
    getAllBooks().then((items) => {
      if (isMounted) setAllBooks(items);
    });
    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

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
    all: allBooks,
    bought: myBought,
    shortlisted: myShortlisted,
    sold: myListings.filter((book) => book.type === "sell"),
    donate: myListings.filter((book) => book.type === "donate"),
    received: [
      { id: 5, name: "English Grammar", price: 0, image: "https://images.unsplash.com/photo-1516979187457-637abb4f9353" },
    ],
  };

  const handleResetData = async () => {
    if (!window.confirm("Reset all test book data and reseed defaults?")) return;
    setIsResetting(true);
    try {
      await resetTestData();
      setReloadKey((prev) => prev + 1);
      alert("Test data reset complete.");
    } catch (error) {
      alert(error.message || "Unable to reset test data.");
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="mybooks-page">
      <TopNavbar />

      <h2 className="page-title">My Books</h2>
      <div className="tabs">
        <button type="button" onClick={handleResetData} disabled={isResetting}>
          {isResetting ? "Resetting..." : "Reset Test Data"}
        </button>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button onClick={() => setActiveTab("all")} className={activeTab === "all" ? "active" : ""}>All Listings</button>
        <button onClick={() => setActiveTab("bought")} className={activeTab === "bought" ? "active" : ""}>Bought</button>
        <button onClick={() => setActiveTab("shortlisted")} className={activeTab === "shortlisted" ? "active" : ""}>Shortlisted</button>
        <button onClick={() => setActiveTab("sold")} className={activeTab === "sold" ? "active" : ""}>Sold</button>
        <button onClick={() => setActiveTab("donate")} className={activeTab === "donate" ? "active" : ""}>Donate</button>
        <button onClick={() => setActiveTab("received")} className={activeTab === "received" ? "active" : ""}>Received</button>
      </div>

      {/* Books Grid */}
      <div className="books-grid">
        {booksData[activeTab].length === 0 ? (
          <div className="empty-state">
            No books yet in this section.
          </div>
        ) : (
          booksData[activeTab].map((book) => (
            <Link key={book.id} className="mybook-card" to={`/book/${book.id}`}>
              <div className="mybook-image-wrap">
                <img src={book.image} alt={book.name} />
              </div>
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
