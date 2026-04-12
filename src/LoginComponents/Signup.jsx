import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import { loginAdmin, loginUser, registerUser } from "../data/userStore";
import { setStoredUserCoords, storeUserProfile } from "../utils/userCoords";
import "./Signup.css";

const authReasonContent = {
  buy: {
    message: "Create an account or sign in to contact the seller and buy this book.",
    heading: "Create Your Account",
    subtext: "Browsing is open for everyone. Account access starts when you want to buy, sell, or save books.",
  },
  sell: {
    message: "Create an account before posting a book for sale or donation.",
    heading: "Create Your Account",
    subtext: "Guests can explore the marketplace, but sellers need an account to create trusted listings.",
  },
  account: {
    message: "Create an account or sign in to open your profile and manage your activity.",
    heading: "Create Your Account",
    subtext: "Your account keeps your listings, saved books, and purchase activity in one place.",
  },
  mybooks: {
    message: "Create an account or sign in to see your books, shortlist, and activity.",
    heading: "Create Your Account",
    subtext: "Guests can browse freely, but personal shelves are available only after login.",
  },
};

const Signup = () => {
  const headingText = "OOnline Bookshelf For You";
  const booksInfoText =
    "Browse a large collection of books across genres and discover affordable picks near your location.";
  const featuredInfoText =
    "Explore handpicked featured titles, trending reads, and fresh listings updated every day.";
  const navigate = useNavigate();
  const location = useLocation();
  const authRef = useRef(null);
  const featureRef = useRef(null);

  const [displayText, setDisplayText] = useState("");
  const [showDescription, setShowDescription] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [typedBooksInfo, setTypedBooksInfo] = useState("");
  const [typedFeaturedInfo, setTypedFeaturedInfo] = useState("");
  const [authPrompt, setAuthPrompt] = useState("");
  const [authHeading, setAuthHeading] = useState("Create Your Account");
  const [authSubtext, setAuthSubtext] = useState(
    "Browse first. Create an account only when you want to buy, sell, or manage your shelf."
  );

  const [loginData, setLoginData] = useState({
    username: "",
    password: "",
  });

  const [registerData, setRegisterData] = useState({
    username: "",
    fullName: "",
    email: "",
    phone: "",
    location: "",
    password: "",
    confirmPassword: "",
  });
  const isRegisterMode = authMode === "register";
  const isAdminMode = authMode === "admin";

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const params = new URLSearchParams(location.search);
    const nextPath = params.get("next") || "/home";

    if (isAdminMode) {
      if (!loginData.username || !loginData.password) {
        alert("Please fill all fields");
        return;
      }

      try {
        await loginAdmin({
          username: loginData.username,
          password: loginData.password,
        });
        navigate("/admin");
      } catch (error) {
        alert(error.message || "Login failed");
      }
      return;
    }

    if (!isRegisterMode) {
      if (!loginData.username || !loginData.password) {
        alert("Please fill all fields");
        return;
      }

      try {
        const user = await loginUser({
          username: loginData.username,
          password: loginData.password,
        });
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("username", user.username);
        storeUserProfile(user);
        if (user.coords?.lat != null && user.coords?.lng != null) {
          setStoredUserCoords(user.coords);
        }
        navigate(nextPath);
      } catch (error) {
        alert(error.message || "Login failed");
      }
      return;
    }

    if (
      !registerData.username ||
      !registerData.email ||
      !registerData.password ||
      !registerData.confirmPassword
    ) {
      alert("Please fill all fields");
      return;
    }

    if (registerData.password !== registerData.confirmPassword) {
      alert("Password and Confirm Password must match");
      return;
    }

    try {
      const user = await registerUser({
        username: registerData.username,
        fullName: registerData.fullName,
        email: registerData.email,
        phone: registerData.phone,
        location: registerData.location,
        password: registerData.password,
      });
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("username", user.username);
      storeUserProfile(user);
      if (user.coords?.lat != null && user.coords?.lng != null) {
        setStoredUserCoords(user.coords);
      }
      navigate(nextPath);
    } catch (error) {
      alert(error.message || "Registration failed");
    }
  };

  const openAuthPanel = (mode = "login") => {
    setAuthMode(mode);
    authRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const scrollToFeatures = () => {
    featureRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    let index = 0;
    setDisplayText("");
    setShowDescription(false);

    const typing = setInterval(() => {
      setDisplayText((prev) => prev + headingText.charAt(index));
      index++;
      if (index === headingText.length) {
        clearInterval(typing);
        setTimeout(() => setShowDescription(true), 300);
      }
    }, 70);

    return () => clearInterval(typing);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const authRequired = params.get("auth") === "required";
    const mode = params.get("mode");
    const reason = params.get("reason");
    const content = authReasonContent[reason] || null;

    if (mode === "register") {
      setAuthMode("register");
      authRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (mode === "admin") {
      setAuthMode("admin");
      authRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (mode === "login" || authRequired) {
      setAuthMode("login");
      authRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    if (authRequired) {
      setAuthPrompt(content?.message || "Please login or create an account to continue.");
    } else {
      setAuthPrompt("");
    }

    if (content) {
      setAuthHeading(content.heading);
      setAuthSubtext(content.subtext);
    } else {
      setAuthHeading("Create Your Account");
      setAuthSubtext(
        "Browse first. Create an account only when you want to buy, sell, or manage your shelf."
      );
    }
  }, [location.search]);

  useEffect(() => {
    let booksIndex = 0;
    let featuredIndex = 0;

    setTypedBooksInfo("");
    setTypedFeaturedInfo("");

    const booksTyping = setInterval(() => {
      booksIndex += 1;
      setTypedBooksInfo(booksInfoText.slice(0, booksIndex));
      if (booksIndex >= booksInfoText.length) {
        clearInterval(booksTyping);
      }
    }, 26);

    const featuredTyping = setInterval(() => {
      featuredIndex += 1;
      setTypedFeaturedInfo(featuredInfoText.slice(0, featuredIndex));
      if (featuredIndex >= featuredInfoText.length) {
        clearInterval(featuredTyping);
      }
    }, 24);

    return () => {
      clearInterval(booksTyping);
      clearInterval(featuredTyping);
    };
  }, []);

  return (
    <div className="signup-page">
      <div className="hero-shell">
        <Navbar
          onSignIn={() => openAuthPanel("login")}
          onJoinNow={() => openAuthPanel("register")}
          onAdminSignIn={() => openAuthPanel("admin")}
        />
        <div className="overlay"></div>

        <section className="hero-main">
          <h1>{displayText}</h1>
          <p className={showDescription ? "show" : ""}>
            Find, buy, and exchange books at affordable prices in your local
            community. Build your personal shelf with stories that matter.
          </p>
          <div className="guest-note">
            No account needed to explore books, categories, and listings. We only ask you to sign up when you want to buy, sell, or open your account.
          </div>
          <div className="hero-buttons">
            <button
              type="button"
              className="browse-hero-btn"
              onClick={() => navigate("/home")}
            >
              Explore Books
            </button>
            <button
              type="button"
              className="get-started-btn"
              onClick={() => openAuthPanel("register")}
            >
              Create Account
            </button>
            <button
              type="button"
              className="learn-more-btn"
              onClick={scrollToFeatures}
            >
              Learn More
            </button>
          </div>
        </section>

        <section className="hero-bottom" ref={featureRef}>
          <div className="feature-grid">
            <article className="feature-card">
              <h3>20M+ Books</h3>
              <p>{typedBooksInfo}</p>
            </article>
            <article className="feature-card">
              <h3>Featured</h3>
              <p>{typedFeaturedInfo}</p>
            </article>
          </div>
        </section>
      </div>

      <section className="auth-section" ref={authRef}>
        <form
          className={`signup-box ${isRegisterMode ? "register-mode" : "login-mode"}`}
          onSubmit={handleSubmit}
        >
          {authPrompt && <p className="auth-required-message">{authPrompt}</p>}
          <div className="auth-mode-tabs">
            <button
              type="button"
              className={`auth-mode-tab${authMode === "login" ? " auth-mode-tab-active" : ""}`}
              onClick={() => setAuthMode("login")}
            >
              User Login
            </button>
            <button
              type="button"
              className={`auth-mode-tab${authMode === "register" ? " auth-mode-tab-active" : ""}`}
              onClick={() => setAuthMode("register")}
            >
              Register
            </button>
            <button
              type="button"
              className={`auth-mode-tab${authMode === "admin" ? " auth-mode-tab-active" : ""}`}
              onClick={() => setAuthMode("admin")}
            >
              Admin Login
            </button>
          </div>
          <h2>
            {isRegisterMode
              ? authHeading
              : isAdminMode
                ? "Admin Access"
                : "Sign In to LocalBookHub"}
          </h2>
          <p className="auth-subtext">
            {isRegisterMode
              ? authSubtext
              : isAdminMode
                ? "Use your admin credentials to manage users, books, and transactions."
                : "Welcome back. Sign in to buy, sell, shortlist books, and manage your account."}
          </p>
          <button
            type="button"
            className="guest-access-btn"
            onClick={() => navigate("/home")}
          >
            Continue browsing without an account
          </button>

          {!isRegisterMode && (
            <>
              <input
                type="text"
                name="username"
                placeholder={isAdminMode ? "Enter admin username" : "Enter username"}
                value={loginData.username}
                onChange={handleLoginChange}
              />
              <input
                type="password"
                name="password"
                placeholder={isAdminMode ? "Enter admin password" : "Enter password"}
                value={loginData.password}
                onChange={handleLoginChange}
              />
            </>
          )}

          {isRegisterMode && (
            <>
              <input
                type="text"
                name="username"
                placeholder="Username"
                value={registerData.username}
                onChange={handleRegisterChange}
              />
              <input
                type="text"
                name="fullName"
                placeholder="Full name (optional)"
                value={registerData.fullName}
                onChange={handleRegisterChange}
              />
              <input
                type="email"
                name="email"
                placeholder="Email address"
                value={registerData.email}
                onChange={handleRegisterChange}
              />
              <input
                type="tel"
                name="phone"
                placeholder="Phone (optional)"
                value={registerData.phone}
                onChange={handleRegisterChange}
              />
              <input
                type="text"
                name="location"
                placeholder="Location (optional)"
                value={registerData.location}
                onChange={handleRegisterChange}
              />
              <input
                type="password"
                name="password"
                placeholder="Create password"
                value={registerData.password}
                onChange={handleRegisterChange}
              />
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm password"
                value={registerData.confirmPassword}
                onChange={handleRegisterChange}
              />
            </>
          )}

          <div className="auth-buttons">
            <button type="submit" className="primary-btn">
              {isRegisterMode ? "Create Account" : isAdminMode ? "Sign In as Admin" : "Sign In"}
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setAuthMode(isRegisterMode ? "login" : "register")}
            >
              {isRegisterMode ? "I Have an Account" : "Create New Account"}
            </button>
          </div>
          {!isAdminMode && (
            <button
              type="button"
              className="admin-switch-btn"
              onClick={() => setAuthMode("admin")}
            >
              Need admin access? Sign in here
            </button>
          )}
          {isAdminMode && (
            <button
              type="button"
              className="admin-switch-btn"
              onClick={() => setAuthMode("login")}
            >
              Back to regular user login
            </button>
          )}
        </form>
      </section>
    </div>
  );
};

export default Signup;
