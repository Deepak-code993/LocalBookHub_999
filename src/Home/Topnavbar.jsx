import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/home", label: "Home" },
  { to: "/mybooks", label: "My Books" },
  { to: "/sell", label: "Sell Now" },
  { to: "/category", label: "Category" },
  { to: "/account", label: "Account" },
];

const TopNavbar = () => {
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  return (
    <div className="top-navbar">
      {navItems.map((item) => (
        <div className="nav-option" key={item.to}>
          <NavLink
            to={
              !isLoggedIn && (item.to === "/mybooks" || item.to === "/sell" || item.to === "/account")
                ? `/?auth=required&mode=register&reason=${
                    item.to === "/sell" ? "sell" : item.to === "/account" ? "account" : "mybooks"
                  }&next=${encodeURIComponent(item.to)}`
                : item.to
            }
            className={({ isActive }) =>
              `nav-option-link${isActive ? " nav-option-link-active" : ""}`
            }
          >
            {item.label}
            {!isLoggedIn && (item.to === "/mybooks" || item.to === "/sell" || item.to === "/account")
              ? " *"
              : ""}
          </NavLink>
        </div>
      ))}
    </div>
  );
};

export default TopNavbar;
