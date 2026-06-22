import { NavLink, useNavigate } from "react-router-dom";

const navItems = [
  { to: "/home", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/category", label: "Books" },
];

const Navbar = ({ onSignIn, onJoinNow, onAdminSignIn }) => {
  const navigate = useNavigate();

  return (
    <nav className="navbar landing-navbar">
      <div className="brand">LocalBookHub</div>

      <div className="landing-links">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `landing-link${isActive ? " landing-link-active" : ""}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </div>

      <div className="landing-actions">
        <button
          type="button"
          className="browse-btn"
          onClick={() => navigate("/home")}
        >
          Browse as Guest
        </button>
        <button type="button" className="signin-btn" onClick={onSignIn}>
          Sign in
        </button>
        <button type="button" className="signin-btn" onClick={onAdminSignIn}>
          Admin
        </button>
        <button type="button" className="join-btn" onClick={onJoinNow}>
          Join Now
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
