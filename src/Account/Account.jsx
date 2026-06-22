import { useEffect, useState } from "react";
import TopNavbar from "../Home/Topnavbar";
import { Link, useNavigate } from "react-router-dom";
import { getAllBooks } from "../data/bookStore";
import { getUserProfile, updateUserProfile } from "../data/userStore";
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
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    location: "",
  });
  const [allBooks, setAllBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    if (!username) return undefined;

    getUserProfile(username)
      .then((profile) => {
        if (!isMounted) return;
        storeUserProfile(profile);
        const userData = {
          fullName: profile.fullName || profile.username || "User",
          username: profile.username || "",
          email: profile.email || "",
          phone: profile.phone || "",
          location: profile.location || "",
        };
        setUser(userData);
        setEditForm({
          fullName: userData.fullName,
          email: userData.email,
          phone: userData.phone,
          location: userData.location,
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

  const handleEditClick = () => {
    setEditMode(true);
    setError("");
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setError("");
    setEditForm({
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      location: user.location,
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    setError("");
    try {
      const updatedUser = await updateUserProfile(username, editForm);
      setUser({
        fullName: updatedUser.fullName || updatedUser.username || "User",
        username: updatedUser.username || "",
        email: updatedUser.email || "",
        phone: updatedUser.phone || "",
        location: updatedUser.location || "",
      });
      storeUserProfile(updatedUser);
      setEditMode(false);
    } catch (err) {
      setError(err.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="account-page">
      <TopNavbar />

      <div className="profile-card">
        {!editMode ? (
          <>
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
              <button className="edit-btn" onClick={handleEditClick}>
                Edit Profile
              </button>
              <button className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </>
        ) : (
          <div className="profile-edit-form">
            <h3>Edit Profile</h3>
            {error && <p className="error-message">{error}</p>}
            
            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={editForm.fullName}
                onChange={handleInputChange}
                placeholder="Enter your full name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={editForm.email}
                onChange={handleInputChange}
                placeholder="Enter your email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={editForm.phone}
                onChange={handleInputChange}
                placeholder="Enter your phone number"
              />
            </div>

            <div className="form-group">
              <label htmlFor="location">Location</label>
              <input
                type="text"
                id="location"
                name="location"
                value={editForm.location}
                onChange={handleInputChange}
                placeholder="Enter your location"
              />
            </div>

            <div className="form-actions">
              <button 
                className="save-btn" 
                onClick={handleSaveProfile}
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
              <button 
                className="cancel-btn" 
                onClick={handleCancelEdit}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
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
