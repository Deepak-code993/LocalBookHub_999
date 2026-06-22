import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import TopNavbar from "../Home/Topnavbar";
import RegionSelector from "../components/RegionSelector";
import { getBookById, saveBookListing, updateBookListing } from "../data/bookStore";
import "./Sellnow.css";

const SellNow = () => {
  const navigate = useNavigate();
  const { bookId } = useParams();
  const isEditing = Boolean(bookId);
  const [typedTitle, setTypedTitle] = useState("");
  const [formData, setFormData] = useState({
    bookName: "",
    image: null,
    category: "Others",
    type: "sell",
    condition: "good",
    price: "",
    description: "",
    exactLocation: "",
    sellerPhone: "",
    sellerEmail: "",
  });

  const [coords, setCoords] = useState(null);
  const [manualCoords, setManualCoords] = useState(() => ({
    lat: coords?.lat != null ? String(coords.lat) : "",
    lng: coords?.lng != null ? String(coords.lng) : "",
  }));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(isEditing);
  const [existingImage, setExistingImage] = useState("");
  const pageTitle = isEditing ? "Edit Book Listing" : "Sell / Donate Book";
  const username = localStorage.getItem("username") || "";

  useEffect(() => {
    let index = 0;
    const typing = setInterval(() => {
      index += 1;
      setTypedTitle(pageTitle.slice(0, index));
      if (index >= pageTitle.length) {
        clearInterval(typing);
      }
    }, 90);

    return () => clearInterval(typing);
  }, [pageTitle]);

  useEffect(() => {
    let isMounted = true;
    if (!isEditing) {
      setIsLoading(false);
      return undefined;
    }

    getBookById(bookId)
      .then((book) => {
        if (!isMounted) return;
        if (!book) {
          navigate("/mybooks");
          return;
        }

        if ((book.sellerName || "").trim().toLowerCase() !== username.trim().toLowerCase()) {
          alert("Only the seller can edit this listing.");
          navigate(`/book/${book.id}`);
          return;
        }

        setFormData({
          bookName: book.name || "",
          image: null,
          category: book.category || "Others",
          type: book.type || "sell",
          condition: book.condition || "good",
          price: Number(book.price) > 0 ? String(book.price) : "",
          description: book.description || "",
          exactLocation: book.exactLocation || "",
          sellerPhone: book.sellerPhone || "",
          sellerEmail: book.sellerEmail || "",
        });
        setExistingImage(book.image || "");
        const nextCoords =
          book.coords?.lat != null && book.coords?.lng != null ? book.coords : null;
        setCoords(nextCoords);
        if (nextCoords) {
          setManualCoords({
            lat: String(nextCoords.lat),
            lng: String(nextCoords.lng),
          });
        }
      })
      .catch(() => {
        if (isMounted) {
          alert("Unable to load this listing for editing.");
          navigate("/mybooks");
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [bookId, isEditing, navigate, username]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "image") {
      setFormData((prev) => ({
        ...prev,
        image: files[0],
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const updateLocation = () => {
    navigator.geolocation.getCurrentPosition((position) => {
      const newCoords = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };
      setCoords(newCoords);
      setManualCoords({
        lat: String(newCoords.lat),
        lng: String(newCoords.lng),
      });
    });
  };

  const handleManualChange = (event) => {
    const { name, value } = event.target;
    setManualCoords((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleManualSubmit = () => {
    const lat = Number(manualCoords.lat);
    const lng = Number(manualCoords.lng);

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      alert("Enter valid latitude and longitude values.");
      return;
    }

    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      alert("Latitude must be between -90 and 90, and longitude between -180 and 180.");
      return;
    }

    setCoords({ lat, lng });
  };

  // Handle region selection from dropdown
  const handleRegionSelect = (region) => {
    setCoords({
      lat: region.lat,
      lng: region.lng,
    });
    setManualCoords({
      lat: String(region.lat),
      lng: String(region.lng),
    });
    // Update exact location with the city name
    setFormData((prev) => ({
      ...prev,
      exactLocation: region.name,
    }));
  };

  const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Unable to read image file"));
      reader.readAsDataURL(file);
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const imageDataUrl = formData.image
        ? await readFileAsDataUrl(formData.image)
        : existingImage;

      const listing = {
        name: formData.bookName,
        image: imageDataUrl,
        category: formData.category,
        type: formData.type,
        condition: formData.condition,
        price: formData.type === "donate" ? 0 : Number(formData.price),
        description: formData.description,
        exactLocation: formData.exactLocation,
        coords,
        sellerName: localStorage.getItem("username") || "Seller",
        sellerPhone: formData.sellerPhone,
        sellerEmail: formData.sellerEmail,
      };

      if (isEditing) {
        const updated = await updateBookListing(bookId, {
          ...listing,
          editorName: username,
        });
        navigate(`/book/${updated.id}`);
        return;
      }

      const created = await saveBookListing(listing);
      navigate(`/book/${created.id}`);
    } catch (error) {
      alert(
        error.message ||
          (isEditing
            ? "Unable to update listing right now. Make sure backend is running."
            : "Unable to create listing right now. Make sure backend is running.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="sell-page">
        <TopNavbar />
        <h2 className="page-title">Loading listing...</h2>
      </div>
    );
  }

  return (
    <div className="sell-page">
      <TopNavbar />

      <h2 className="page-title">
        {typedTitle}
        <span className="title-cursor" aria-hidden="true">
          |
        </span>
      </h2>
      <p className="page-subtitle">
        Create a standout listing and reach nearby readers faster.
      </p>

      <form className="sell-form" onSubmit={handleSubmit}>
        <div className="sell-form-grid">
          <div className="form-field">
            <label>Book Name</label>
            <input
              type="text"
              name="bookName"
              value={formData.bookName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label>Upload Book Image</label>
            <input
              type="file"
              name="image"
              accept="image/*"
              onChange={handleChange}
              required={!isEditing}
            />
          </div>

          <div className="form-field">
            <label>Type</label>
            <select name="type" value={formData.type} onChange={handleChange}>
              <option value="sell">For Sell</option>
              <option value="donate">For Donate</option>
            </select>
          </div>

          <div className="form-field">
            <label>Category</label>
            <select name="category" value={formData.category} onChange={handleChange}>
              <option value="Fiction">Fiction</option>
              <option value="Non-Fiction">Non-Fiction</option>
              <option value="Science">Science</option>
              <option value="Literature">Literature</option>
              <option value="Others">Others</option>
            </select>
          </div>

          <div className="form-field">
            <label>Book Condition</label>
            <select
              name="condition"
              value={formData.condition}
              onChange={handleChange}
            >
              <option value="new">New</option>
              <option value="good">Good</option>
              <option value="average">Average</option>
              <option value="bad">Bad</option>
            </select>
          </div>

          {formData.type === "sell" && (
            <div className="form-field">
              <label>Price (INR)</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <div className="form-field form-field-wide">
            <label>Book Description</label>
            <textarea
              name="description"
              rows="5"
              value={formData.description}
              onChange={handleChange}
            ></textarea>
          </div>

          <div className="form-field form-field-wide">
            <label>Exact Address</label>
            <input
              type="text"
              name="exactLocation"
              value={formData.exactLocation}
              onChange={handleChange}
              placeholder="Enter your area / street"
            />
          </div>

          <div className="form-field">
            <label>Seller Phone</label>
            <input
              type="tel"
              name="sellerPhone"
              value={formData.sellerPhone}
              onChange={handleChange}
              placeholder="Enter contact number"
              required
            />
          </div>

          <div className="form-field">
            <label>Seller Email</label>
            <input
              type="email"
              name="sellerEmail"
              value={formData.sellerEmail}
              onChange={handleChange}
              placeholder="Enter email"
            />
          </div>
        </div>

        <div className="manual-location-form">
          <h3 className="location-form-title">📍 Quick Select Region</h3>
          <RegionSelector onSelectRegion={handleRegionSelect} />
        </div>

        <div className="manual-location-form">
          <h3 className="location-form-title">Manual Location Entry</h3>
          <div className="manual-location-grid">
            <input
              type="number"
              name="lat"
              step="any"
              placeholder="Latitude"
              value={manualCoords.lat}
              onChange={handleManualChange}
            />
            <input
              type="number"
              name="lng"
              step="any"
              placeholder="Longitude"
              value={manualCoords.lng}
              onChange={handleManualChange}
            />
          </div>
          <button type="button" onClick={handleManualSubmit} className="manual-location-btn">
            Save Manual Coordinates
          </button>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={updateLocation}
            className="location-btn"
          >
            Update Current Location
          </button>
          <button type="submit" className="submit-btn">
            {isSubmitting ? (isEditing ? "Saving..." : "Submitting...") : isEditing ? "Save Changes" : "Submit Listing"}
          </button>
        </div>

        {coords && (
          <div className="selected-location-panel">
            <p>
              <strong>Current Location:</strong> {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
            </p>
            <p>
              This is the location that will be saved with this listing.
            </p>
          </div>
        )}

        {coords && (
          <div className="map-wrap">
            <iframe
              title="map"
              width="100%"
              height="260"
              src={`https://maps.google.com/maps?q=${coords.lat},${coords.lng}&z=15&output=embed`}
            ></iframe>
          </div>
        )}
      </form>
    </div>
  );
};

export default SellNow;
