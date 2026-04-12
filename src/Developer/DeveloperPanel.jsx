import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import TopNavbar from "../Home/Topnavbar";
import { deleteAdminBook, deleteAdminUser, getAdminBooks, getAdminUsers, isAdminAuthenticated, logoutAdmin } from "../data/userStore";
import "./DeveloperPanel.css";

const DeveloperPanel = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    try {
      const [userItems, bookItems] = await Promise.all([getAdminUsers(), getAdminBooks()]);
      setUsers(userItems);
      setBooks(bookItems);
    } catch (error) {
      alert(error.message || "Unable to load developer dashboard.");
      if ((error.message || "").toLowerCase().includes("denied")) {
        navigate("/");
      }
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (!isAdminAuthenticated()) {
      navigate("/admin");
      return;
    }
    loadDashboard();
  }, [loadDashboard, navigate]);

  const handleDeleteUser = async (username, deleteBooks) => {
    const confirmText = deleteBooks
      ? `Delete user "${username}" and all books listed by this user?`
      : `Delete user "${username}" only?`;
    if (!window.confirm(confirmText)) return;

    try {
      await deleteAdminUser(username, deleteBooks);
      await loadDashboard();
    } catch (error) {
      alert(error.message || "Unable to delete user.");
    }
  };

  const handleDeleteBook = async (bookId, name) => {
    if (!window.confirm(`Delete book "${name}"?`)) return;
    try {
      await deleteAdminBook(bookId);
      await loadDashboard();
    } catch (error) {
      alert(error.message || "Unable to delete book.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("username");
    localStorage.removeItem("isDeveloper");
    logoutAdmin();
    navigate("/");
  };

  return (
    <div className="developer-page">
      <TopNavbar />
      <div className="developer-header">
        <div>
          <h1>Developer Console</h1>
          <p>Inspect all user accounts, review listings, and remove unsafe or unwanted data.</p>
        </div>
        <button type="button" className="developer-logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {isLoading ? (
        <div className="developer-empty">Loading developer data...</div>
      ) : (
        <>
          <section className="developer-section">
            <div className="developer-section-title">
              <h2>Users</h2>
              <span>{users.length} accounts</span>
            </div>
            {users.length === 0 ? (
              <div className="developer-empty">No user accounts found.</div>
            ) : (
              <div className="developer-grid">
                {users.map((user) => (
                  <article key={user.username} className="developer-card">
                    <h3>{user.fullName || user.username}</h3>
                    <p>@{user.username}</p>
                    <p>{user.email || "No email"}</p>
                    <p>{user.phone || "No phone"}</p>
                    <p>{user.location || "No location"}</p>
                    <div className="developer-stats">
                      <span>Listed: {user.stats?.listed || 0}</span>
                      <span>Bought: {user.stats?.bought || 0}</span>
                      <span>Donated: {user.stats?.donated || 0}</span>
                      <span>Sold: {user.stats?.sold || 0}</span>
                    </div>
                    <div className="developer-card-actions">
                      <button type="button" onClick={() => handleDeleteUser(user.username, false)}>
                        Delete User
                      </button>
                      <button
                        type="button"
                        className="danger-strong"
                        onClick={() => handleDeleteUser(user.username, true)}
                      >
                        Delete User + Books
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="developer-section">
            <div className="developer-section-title">
              <h2>Books</h2>
              <span>{books.length} listings</span>
            </div>
            {books.length === 0 ? (
              <div className="developer-empty">No books found.</div>
            ) : (
              <div className="developer-book-list">
                {books.map((book) => (
                  <article key={book._id || book.id} className="developer-book-card">
                    <div>
                      <h3>{book.name}</h3>
                      <p>Seller: {book.sellerName || "Unknown"}</p>
                      <p>Type: {book.type || "N/A"}</p>
                      <p>Status: {book.status || "available"}</p>
                    </div>
                    <button type="button" onClick={() => handleDeleteBook(book._id || book.id, book.name)}>
                      Delete Book
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default DeveloperPanel;
