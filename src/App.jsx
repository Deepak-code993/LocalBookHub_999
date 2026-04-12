import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Signup from "./LoginComponents/Signup";
import Home from "./Home/Home";
import MyBooks from "./Mybooks/Mybooks";
import SellNow from "./Bookshortlist/Sellnow";
import Category from "./Categories/Category";
import Account from "./Account/Account";
import BookDetails from "./BookDetails/BookDetails";
import About from "./About/About";
import Admin from "./Admin/Admin";
import DeveloperPanel from "./Developer/DeveloperPanel";

const getAuthReason = (pathname) => {
  if (pathname.startsWith("/sell")) return "sell";
  if (pathname.startsWith("/account")) return "account";
  if (pathname.startsWith("/mybooks")) return "mybooks";
  return "account";
};

const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  if (!isLoggedIn) {
    const nextPath = encodeURIComponent(`${location.pathname}${location.search}`);
    const reason = getAuthReason(location.pathname);
    return (
      <Navigate
        to={`/?auth=required&next=${nextPath}&mode=register&reason=${reason}`}
        replace
      />
    );
  }

  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Signup />} />
        <Route path="/home" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route
          path="/mybooks"
          element={
            <ProtectedRoute>
              <MyBooks />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sell"
          element={
            <ProtectedRoute>
              <SellNow />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sell/:bookId/edit"
          element={
            <ProtectedRoute>
              <SellNow />
            </ProtectedRoute>
          }
        />
        <Route
          path="/category"
          element={<Category />}
        />
        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <Account />
            </ProtectedRoute>
          }
        />
        <Route
          path="/book/:bookId"
          element={<BookDetails />}
        />
        <Route path="/admin" element={<Admin />} />
        <Route path="/developer" element={<DeveloperPanel />} />
      </Routes>
    </Router>
  );
}

export default App;
