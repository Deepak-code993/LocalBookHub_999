import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import TopNavbar from "../Home/Topnavbar";
import { buyBook, getBookById, toggleShortlistBook } from "../data/bookStore";
import { calculateDistanceKm } from "../utils/distance";
import { getStoredUserCoords, USER_COORDS_UPDATED_EVENT } from "../utils/userCoords";
import "./BookDetails.css";

const labelize = (value) => {
  if (!value) return "Not specified";
  return value.charAt(0).toUpperCase() + value.slice(1);
};

const normalizePhoneForWhatsApp = (phone) => {
  if (!phone) return "";
  const digitsOnly = String(phone).replace(/\D/g, "");
  if (!digitsOnly) return "";

  if (digitsOnly.length === 10) {
    return `91${digitsOnly}`;
  }

  return digitsOnly;
};

const BookDetails = () => {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [userCoords, setUserCoords] = useState(getStoredUserCoords());
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const username = localStorage.getItem("username") || "";

  useEffect(() => {
    let isMounted = true;
    getBookById(bookId)
      .then((item) => {
        if (isMounted) setBook(item);
      })
      .finally(() => {
        if (isMounted) setIsLoaded(true);
      });
    return () => {
      isMounted = false;
    };
  }, [bookId]);

  useEffect(() => {
    const syncCoords = () => setUserCoords(getStoredUserCoords());
    window.addEventListener(USER_COORDS_UPDATED_EVENT, syncCoords);
    window.addEventListener("storage", syncCoords);
    return () => {
      window.removeEventListener(USER_COORDS_UPDATED_EVENT, syncCoords);
      window.removeEventListener("storage", syncCoords);
    };
  }, []);

  const distanceKm = useMemo(() => calculateDistanceKm(userCoords, book?.coords), [userCoords, book]);

  const isShortlisted = useMemo(() => {
    if (!book || !username) return false;
    return (book.shortlistedBy || []).includes(username);
  }, [book, username]);

  if (isLoaded && !book) {
    return <Navigate to="/home" replace />;
  }

  if (!book) {
    return (
      <div className="book-details-page">
        <TopNavbar />
        <p>Loading book details...</p>
      </div>
    );
  }

  const handleBuyAttempt = async () => {
    if (!isLoggedIn) {
      navigate(`/?auth=required&next=${encodeURIComponent(`/book/${book.id}`)}&mode=register&reason=buy`);
      return;
    }

    const buyerName = localStorage.getItem("username") || "Buyer";
    const whatsappPhone = normalizePhoneForWhatsApp(book.sellerPhone);
    if (!whatsappPhone) {
      alert("Seller phone number is not available for WhatsApp.");
      return;
    }

    const message = `Hi ${book.sellerName || "Seller"}, I am ${buyerName}. I would like to buy your "${book.name}" book. Is it still available?`;
    const whatsappUrl = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");

    setIsSaving(true);
    try {
      const updated = await buyBook(book.id, buyerName);
      setBook(updated);
    } catch (error) {
      alert(error.message || "Unable to mark this book as bought.");
      setIsSaving(false);
      return;
    }
    setIsSaving(false);
  };

  const handleShortlist = async () => {
    if (!isLoggedIn) {
      navigate(`/?auth=required&next=${encodeURIComponent(`/book/${book.id}`)}&mode=register&reason=buy`);
      return;
    }

    setIsSaving(true);
    try {
      const updated = await toggleShortlistBook(book.id, username);
      setBook(updated);
    } catch (error) {
      alert(error.message || "Unable to update shortlist right now.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="book-details-page">
      <TopNavbar />

      <div className="book-details-card">
        <div className="book-image-wrap">
          <img src={book.image} alt={book.name} />
        </div>

        <div className="book-details-content">
          <h2>{book.name}</h2>
          <p className="book-details-price">
            {Number(book.price) > 0 ? `INR ${book.price}` : "Free / Donate"}
          </p>

          <div className="book-meta-grid">
            <div>
              <span className="meta-label">Condition</span>
              <p>{labelize(book.condition)}</p>
            </div>
            <div>
              <span className="meta-label">Type</span>
              <p>{labelize(book.type)}</p>
            </div>
            <div>
              <span className="meta-label">Status</span>
              <p>{labelize(book.status || "available")}</p>
            </div>
            <div>
              <span className="meta-label">Location</span>
              <p>{book.exactLocation || "Not specified"}</p>
            </div>
            <div>
              <span className="meta-label">Distance</span>
              <p>
                {distanceKm !== null
                  ? `${distanceKm.toFixed(2)} km away`
                  : "Enable location to see distance"}
              </p>
            </div>
          </div>

          <div className="book-description">
            <h4>Description</h4>
            <p>{book.description || "No description added."}</p>
          </div>

          <div className="seller-card">
            <h4>{isLoggedIn ? "Seller Contact" : "Buy This Book"}</h4>
            {!isLoggedIn && (
              <>
                <p>You can read full book details without an account.</p>
                <p>Create an account when you are ready to contact the seller, buy this book, or save it to your shortlist.</p>
              </>
            )}
            {isLoggedIn && (
              <>
                <p>
                  <strong>Name:</strong> {book.sellerName || "Not specified"}
                </p>
                <p>
                  <strong>Phone:</strong> {book.sellerPhone || "Not specified"}
                </p>
                <p>
                  <strong>Email:</strong> {book.sellerEmail || "Not specified"}
                </p>
              </>
            )}
            <button
              className="buy-now-btn"
              type="button"
              onClick={handleBuyAttempt}
              disabled={isSaving}
            >
              {isLoggedIn ? "Buy + Contact Seller on WhatsApp" : "Login / Register to Buy"}
            </button>
            <button
              className="buy-now-btn secondary-btn"
              type="button"
              onClick={handleShortlist}
              disabled={isSaving}
            >
              {isShortlisted ? "Remove from Shortlist" : "Shortlist This Book"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetails;
