import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import TopNavbar from "../Home/Topnavbar";
import { saveBookListing } from "../data/bookStore";
import "./Sellnow.css";

const PAGE_TITLE = "Sell / Donate Book";

const SellNow = () => {
  const navigate = useNavigate();
  const [typedTitle, setTypedTitle] = useState("");
  const [formData, setFormData] = useState({
    bookName: "",
    image: null,
    type: "sell",
    condition: "good",
    price: "",
    description: "",
    exactLocation: "",
    sellerPhone: "",
    sellerEmail: "",
  });

  const [coords, setCoords] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let index = 0;
    const typing = setInterval(() => {
      index += 1;
      setTypedTitle(PAGE_TITLE.slice(0, index));
      if (index >= PAGE_TITLE.length) {
        clearInterval(typing);
      }
    }, 90);

    return () => clearInterval(typing);
  }, []);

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
      setCoords({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      });
    });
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
        : "";

      const listing = {
        name: formData.bookName,
        image: imageDataUrl,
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

      const created = await saveBookListing(listing);
      navigate(`/book/${created.id}`);
    } catch (error) {
      alert(error.message || "Unable to create listing right now. Make sure backend is running.");
    } finally {
      setIsSubmitting(false);
    }
  };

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
              required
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

        <div className="form-actions">
          <button
            type="button"
            onClick={updateLocation}
            className="location-btn"
          >
            Update Current Location
          </button>
          <button type="submit" className="submit-btn">
            {isSubmitting ? "Submitting..." : "Submit Listing"}
          </button>
        </div>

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
