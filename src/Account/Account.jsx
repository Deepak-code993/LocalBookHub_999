import { useEffect, useState } from "react";
import TopNavbar from "../Home/Topnavbar";
import { Link, useNavigate } from "react-router-dom";
import { getAllBooks } from "../data/bookStore";
import { getUserProfile } from "../data/userStore";
import { storeUserProfile } from "../utils/userCoords";
import "./Account.css";

const Account = () => {
  const navigate = useNavigate();
  const username = localStorage.getItem("username") || "";
  const [user, setUser] = useState({
    fullName: "User",
    username: "",
    email: "",
    phone: "",
    location: "",
  });
  const [allBooks, setAllBooks] = useState([]);

  useEffect(() => {
    let isMounted = true;
    if (!username) return undefined;

    getUserProfile(username)
      .then((profile) => {
        if (!isMounted) return;
        storeUserProfile(profile);
        setUser({
          fullName: profile.fullName || profile.username || "User",
          username: profile.username || "",
          email: profile.email || "",
          phone: profile.phone || "",
          location: profile.location || "",
        });
      })
      .catch(() => {
        if (!isMounted) return;
        setUser((prev) => ({
          ...prev,
          fullName: username,
          username,
        }));
      });

    return () => {
      isMounted = false;
    };
  }, [username]);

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

  const normalizedUsername = username.trim().toLowerCase();
  const myListings = allBooks.filter(
    (book) => (book.sellerName || "").trim().toLowerCase() === normalizedUsername
  );
  const soldBooks = myListings.filter((book) => book.type === "sell");
  const donatedBooks = myListings.filter((book) => book.type === "donate");
  const receivedBooks = allBooks.filter(
    (book) => (book.buyerName || "").trim().toLowerCase() === normalizedUsername
  );

  const stats = {
    selling: soldBooks.filter((book) => book.status !== "sold").length,
    bought: receivedBooks.length,
    donated: donatedBooks.length,
    received: receivedBooks.filter((book) => Number(book.price) === 0 || book.type === "donate").length,
  };

  const books = {
    selling: soldBooks.filter((book) => book.status !== "sold"),
    bought: receivedBooks,
    donated: donatedBooks,
    received: receivedBooks.filter((book) => Number(book.price) === 0 || book.type === "donate"),
  };

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("username");
    navigate("/");
  };

  return (
    <div className="account-page">
      <TopNavbar />

      <div className="profile-card">
        <div className="profile-left">
          <div className="profile-avatar">
            {(user.fullName || "U")
              .split(" ")
              .map((v) => v[0] || "")
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>
        </div>

        <div className="profile-info">
          <h2>{user.fullName || user.username || "User"}</h2>
          <p>{user.username ? `@${user.username}` : "No username"}</p>
          <p>{user.email || "No email"}</p>
          <p>{user.phone || "No phone"}</p>
          <p>{user.location || "No location"}</p>
        </div>

        <div className="profile-actions">
          <button className="edit-btn">Edit Profile</button>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <div className="stats-section">
        <div className="stat-box">
          <h3>{stats.selling}</h3>
          <p>Selling</p>
        </div>

        <div className="stat-box">
          <h3>{stats.bought}</h3>
          <p>Bought</p>
        </div>

        <div className="stat-box">
          <h3>{stats.donated}</h3>
          <p>Donated</p>
        </div>

        <div className="stat-box">
          <h3>{stats.received}</h3>
          <p>Received</p>
        </div>
      </div>

      <div className="book-activity">
        {Object.keys(books).map((section) => (
          <div key={section} className="activity-section">
            <h3>{section.toUpperCase()}</h3>

            <div className="activity-row">
              {books[section].length === 0 ? (
                <div className="activity-card">
                  <p className="activity-name">No books yet</p>
                  <p className="activity-price">This section is empty.</p>
                </div>
              ) : (
                books[section].map((book) => (
                  <Link key={book.id} className="activity-card" to={`/book/${book.id}`}>
                    <p className="activity-name">{book.name}</p>
                    <p className="activity-price">
                      {Number(book.price) > 0 ? `INR ${book.price}` : "Free / Donated"}
                    </p>
                  </Link>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Account;
