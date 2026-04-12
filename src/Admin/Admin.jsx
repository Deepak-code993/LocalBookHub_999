import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { deleteAdminBook, deleteAdminUser, getAdminBooks, getAdminIdentity, getAdminUsers, isAdminAuthenticated, loginAdmin, logoutAdmin, setAdminUserBan } from "../data/userStore";
import "./Admin.css";

const tabs = ["Dashboard", "Users", "Books", "Transactions"];

const Admin = () => {
  const navigate = useNavigate();
  const [authed, setAuthed] = useState(() => isAdminAuthenticated());
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmAction, setConfirmAction] = useState(null);
  const [toast, setToast] = useState(null);
  const [searchUser, setSearchUser] = useState("");
  const [searchBook, setSearchBook] = useState("");
  const adminIdentity = getAdminIdentity();

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    if (!authed) return;
    setLoading(true);
    setError("");
    try {
      const [usersData, booksData] = await Promise.all([
        getAdminUsers(),
        getAdminBooks(),
      ]);
      setUsers(usersData);
      setBooks(booksData.map((b) => ({ ...b, id: b.id || b._id })));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [authed]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await loginAdmin(loginForm);
      setAuthed(true);
      setLoginError("");
    } catch {
      setLoginError("Invalid admin credentials.");
    }
  };

  const handleLogout = () => {
    logoutAdmin();
    setAuthed(false);
    navigate("/");
  };

  const doConfirm = (action, label, onConfirm) => {
    setConfirmAction({ action, label, onConfirm });
  };

  const executeConfirm = async () => {
    if (!confirmAction) return;
    try {
      await confirmAction.onConfirm();
      showToast(confirmAction.label + " successful.");
      fetchData();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setConfirmAction(null);
    }
  };

  const banUser = (username, banned) =>
    doConfirm(
      "Ban/Restrict User",
      `User ${username} ${banned ? "unbanned" : "banned"}`,
      () => setAdminUserBan(username, !banned)
    );

  const removeUser = (username) =>
    doConfirm(
      "Remove User",
      `User ${username} removed`,
      () => deleteAdminUser(username, false)
    );

  const removeBook = (bookId, name) =>
    doConfirm(
      "Remove Book",
      `Book "${name}" removed`,
      () => deleteAdminBook(bookId)
    );

  // Derived stats
  const totalSold = books.filter((b) => b.status === "sold").length;
  const totalAvailable = books.filter((b) => b.status === "available").length;
  const transactions = books.filter((b) => b.status === "sold" || b.buyerName);
  const bannedCount = users.filter((u) => u.banned).length;

  const filteredUsers = users.filter(
    (u) =>
      u.username?.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.fullName?.toLowerCase().includes(searchUser.toLowerCase())
  );

  const filteredBooks = books.filter(
    (b) =>
      b.name?.toLowerCase().includes(searchBook.toLowerCase()) ||
      b.sellerName?.toLowerCase().includes(searchBook.toLowerCase())
  );

  if (!authed) {
    return (
      <div className="admin-login-page">
        <div className="admin-login-card">
          <div className="admin-login-icon">🛡️</div>
          <h2 className="admin-login-title">Admin Access</h2>
          <p className="admin-login-sub">LocalBookHub Control Panel</p>
          {loginError && <div className="admin-error-banner">{loginError}</div>}
          <form onSubmit={handleLogin} className="admin-login-form">
            <div className="admin-field">
              <label>Username</label>
              <input
                type="text"
                placeholder="Admin username"
                value={loginForm.username}
                onChange={(e) => setLoginForm((p) => ({ ...p, username: e.target.value }))}
                autoComplete="username"
              />
            </div>
            <div className="admin-field">
              <label>Password</label>
              <input
                type="password"
                placeholder="Admin password"
                value={loginForm.password}
                onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))}
                autoComplete="current-password"
              />
            </div>
            <button type="submit" className="admin-login-btn">
              Sign In as Admin
            </button>
          </form>
          <button className="admin-back-link" onClick={() => navigate("/")}>
            ← Back to site
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      {/* Toast */}
      {toast && (
        <div className={`admin-toast admin-toast--${toast.type}`}>
          {toast.type === "success" ? "✓" : "✕"} {toast.msg}
        </div>
      )}

      {/* Confirm Modal */}
      {confirmAction && (
        <div className="admin-modal-overlay" onClick={() => setConfirmAction(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-icon">⚠️</div>
            <h3 className="admin-modal-title">{confirmAction.action}</h3>
            <p className="admin-modal-desc">Are you sure? This action cannot be undone.</p>
            <div className="admin-modal-btns">
              <button className="admin-btn admin-btn--danger" onClick={executeConfirm}>
                Confirm
              </button>
              <button className="admin-btn admin-btn--ghost" onClick={() => setConfirmAction(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="admin-header">
        <div className="admin-header-brand">
          <span className="admin-shield">🛡️</span>
          <div>
            <span className="admin-brand-name">LocalBookHub</span>
            <span className="admin-badge">Admin Panel</span>
          </div>
        </div>
        <div className="admin-header-actions">
          <span className="admin-logged-as">Logged in as <strong>{adminIdentity || "admin"}</strong></span>
          <button className="admin-btn admin-btn--ghost admin-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        {tabs.map((tab) => (
          <button
            key={tab}
            className={`admin-tab${activeTab === tab ? " admin-tab--active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === "Dashboard" && "📊 "}
            {tab === "Users" && "👥 "}
            {tab === "Books" && "📚 "}
            {tab === "Transactions" && "🔄 "}
            {tab}
          </button>
        ))}
      </div>

      <div className="admin-content">
        {loading && (
          <div className="admin-loading">
            <div className="admin-spinner" />
            Loading data...
          </div>
        )}
        {error && !loading && (
          <div className="admin-error-banner admin-error-banner--full">
            ⚠️ {error}
            <button className="admin-retry" onClick={fetchData}>Retry</button>
          </div>
        )}

        {/* Dashboard Tab */}
        {activeTab === "Dashboard" && !loading && (
          <div className="admin-dashboard">
            <h2 className="admin-section-title">Overview</h2>
            <div className="admin-stats-grid">
              <div className="admin-stat-card">
                <div className="admin-stat-icon">👥</div>
                <div className="admin-stat-value">{users.length}</div>
                <div className="admin-stat-label">Total Users</div>
              </div>
              <div className="admin-stat-card">
                <div className="admin-stat-icon">📚</div>
                <div className="admin-stat-value">{books.length}</div>
                <div className="admin-stat-label">Total Books</div>
              </div>
              <div className="admin-stat-card">
                <div className="admin-stat-icon">✅</div>
                <div className="admin-stat-value">{totalAvailable}</div>
                <div className="admin-stat-label">Available</div>
              </div>
              <div className="admin-stat-card">
                <div className="admin-stat-icon">🔄</div>
                <div className="admin-stat-value">{totalSold}</div>
                <div className="admin-stat-label">Sold / Donated</div>
              </div>
              <div className="admin-stat-card">
                <div className="admin-stat-icon">🚫</div>
                <div className="admin-stat-value">{bannedCount}</div>
                <div className="admin-stat-label">Banned Users</div>
              </div>
              <div className="admin-stat-card">
                <div className="admin-stat-icon">📋</div>
                <div className="admin-stat-value">{transactions.length}</div>
                <div className="admin-stat-label">Transactions</div>
              </div>
            </div>

            <h2 className="admin-section-title" style={{ marginTop: "28px" }}>
              Recent Registrations
            </h2>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>Location</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {users.slice(0, 8).map((u) => (
                    <tr key={u.username} className={u.banned ? "admin-row--banned" : ""}>
                      <td><span className="admin-username-pill">@{u.username}</span></td>
                      <td>{u.fullName || "—"}</td>
                      <td className="admin-email">{u.email}</td>
                      <td>{u.location || "—"}</td>
                      <td>
                        <span className={`admin-status-pill ${u.banned ? "admin-status--banned" : "admin-status--active"}`}>
                          {u.banned ? "Banned" : "Active"}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr><td colSpan="5" className="admin-empty">No users found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === "Users" && !loading && (
          <div className="admin-section">
            <div className="admin-section-header">
              <h2 className="admin-section-title">All Users ({filteredUsers.length})</h2>
              <input
                className="admin-search"
                placeholder="Search users..."
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
              />
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Location</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u.username} className={u.banned ? "admin-row--banned" : ""}>
                      <td><span className="admin-username-pill">@{u.username}</span></td>
                      <td>{u.fullName || "—"}</td>
                      <td className="admin-email">{u.email}</td>
                      <td>{u.phone || "—"}</td>
                      <td>{u.location || "—"}</td>
                      <td className="admin-date">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                      </td>
                      <td>
                        <span className={`admin-status-pill ${u.banned ? "admin-status--banned" : "admin-status--active"}`}>
                          {u.banned ? "Banned" : "Active"}
                        </span>
                      </td>
                      <td>
                        <div className="admin-action-btns">
                          <button
                            className={`admin-btn admin-btn--sm ${u.banned ? "admin-btn--success" : "admin-btn--warn"}`}
                            onClick={() => banUser(u.username, u.banned)}
                          >
                            {u.banned ? "Unban" : "Ban"}
                          </button>
                          <button
                            className="admin-btn admin-btn--sm admin-btn--danger"
                            onClick={() => removeUser(u.username)}
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr><td colSpan="8" className="admin-empty">No users found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Books Tab */}
        {activeTab === "Books" && !loading && (
          <div className="admin-section">
            <div className="admin-section-header">
              <h2 className="admin-section-title">All Books ({filteredBooks.length})</h2>
              <input
                className="admin-search"
                placeholder="Search books or seller..."
                value={searchBook}
                onChange={(e) => setSearchBook(e.target.value)}
              />
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Book Name</th>
                    <th>Type</th>
                    <th>Condition</th>
                    <th>Price</th>
                    <th>Seller</th>
                    <th>Status</th>
                    <th>Buyer</th>
                    <th>Listed</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBooks.map((b) => (
                    <tr key={b.id}>
                      <td className="admin-book-name">{b.name}</td>
                      <td>
                        <span className={`admin-type-pill admin-type--${b.type}`}>
                          {b.type === "donate" ? "Donate" : "Sell"}
                        </span>
                      </td>
                      <td className="admin-condition">{b.condition}</td>
                      <td>{b.type === "donate" ? "Free" : `₹${b.price}`}</td>
                      <td><span className="admin-username-pill">@{b.sellerName}</span></td>
                      <td>
                        <span className={`admin-status-pill ${b.status === "sold" ? "admin-status--sold" : "admin-status--active"}`}>
                          {b.status}
                        </span>
                      </td>
                      <td>{b.buyerName ? <span className="admin-username-pill">@{b.buyerName}</span> : "—"}</td>
                      <td className="admin-date">
                        {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : "—"}
                      </td>
                      <td>
                        <button
                          className="admin-btn admin-btn--sm admin-btn--danger"
                          onClick={() => removeBook(b.id, b.name)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredBooks.length === 0 && (
                    <tr><td colSpan="9" className="admin-empty">No books found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Transactions Tab */}
        {activeTab === "Transactions" && !loading && (
          <div className="admin-section">
            <div className="admin-section-header">
              <h2 className="admin-section-title">All Transactions ({transactions.length})</h2>
            </div>
            {transactions.length === 0 ? (
              <div className="admin-empty-state">
                <div className="admin-empty-icon">🔄</div>
                <p>No transactions yet.</p>
              </div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Book</th>
                      <th>Type</th>
                      <th>Price</th>
                      <th>Seller</th>
                      <th>Buyer</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((b) => (
                      <tr key={b.id}>
                        <td className="admin-book-name">{b.name}</td>
                        <td>
                          <span className={`admin-type-pill admin-type--${b.type}`}>
                            {b.type === "donate" ? "Donated" : "Sold"}
                          </span>
                        </td>
                        <td>{b.type === "donate" ? "Free" : `₹${b.price}`}</td>
                        <td><span className="admin-username-pill">@{b.sellerName}</span></td>
                        <td>
                          {b.buyerName
                            ? <span className="admin-username-pill">@{b.buyerName}</span>
                            : <span className="admin-text-muted">—</span>}
                        </td>
                        <td>
                          <span className="admin-status-pill admin-status--sold">
                            Completed
                          </span>
                        </td>
                        <td className="admin-date">
                          {b.updatedAt ? new Date(b.updatedAt).toLocaleDateString() : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
