import { Link } from "react-router-dom";
import "./About.css";

const About = () => {
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  return (
    <div className="about-page">
      <header className="about-header">
        <div className="about-brand">Bookshelf</div>
        <nav className="about-links">
          <Link to="/home">Home</Link>
          <Link to="/category">Books</Link>
          <Link to={isLoggedIn ? "/account" : "/?auth=required&next=%2Faccount"}>Account</Link>
        </nav>
      </header>

      <main className="about-content">
        <h1>About LocalBookHub</h1>
        <p>
          LocalBookHub helps readers discover nearby books, connect with local sellers, and
          exchange books affordably.
        </p>
        <p>
          You can browse books and listings without login. Login or register is required when
          you want to buy, sell, update location, or access your account.
        </p>
        <div className="about-actions">
          <Link className="about-btn primary" to="/category">
            Browse Books
          </Link>
          {!isLoggedIn && (
            <Link className="about-btn" to="/?mode=register">
              Create Account
            </Link>
          )}
        </div>
      </main>
    </div>
  );
};

export default About;
