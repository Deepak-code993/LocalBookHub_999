import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getStoredUserCoords, setStoredUserCoords, storeUserProfile } from "../utils/userCoords";
import { updateUserLocation } from "../data/userStore";

const LocationSection = () => {
  const [coords, setCoords] = useState(getStoredUserCoords());
  const [manualCoords, setManualCoords] = useState(() => {
    const nextCoords = getStoredUserCoords();
    return {
      lat: nextCoords?.lat != null ? String(nextCoords.lat) : "",
      lng: nextCoords?.lng != null ? String(nextCoords.lng) : "",
    };
  });
  const navigate = useNavigate();

  const ensureLoggedIn = () => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    if (!isLoggedIn) {
      navigate("/?auth=required&next=%2Fhome&mode=login");
      return false;
    }
    return true;
  };

  const persistCoords = (nextCoords) => {
    setCoords(nextCoords);
    setManualCoords({
      lat: String(nextCoords.lat),
      lng: String(nextCoords.lng),
    });
    setStoredUserCoords(nextCoords);

    const username = localStorage.getItem("username") || "";
    if (username) {
      updateUserLocation(username, { coords: nextCoords })
        .then((updatedUser) => {
          storeUserProfile(updatedUser);
        })
        .catch(() => {});
    }
  };

  const updateLocation = () => {
    if (!ensureLoggedIn()) return;

    navigator.geolocation.getCurrentPosition((position) => {
      persistCoords({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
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

  const handleManualSubmit = (event) => {
    event.preventDefault();
    if (!ensureLoggedIn()) return;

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

    persistCoords({ lat, lng });
  };

  return (
    <div className="location-section">
      <button className="location-btn" onClick={updateLocation}>
        <span className="location-btn-glow" aria-hidden="true"></span>
        <span className="location-btn-text">Update Location</span>
      </button>

      <form className="manual-location-form" onSubmit={handleManualSubmit}>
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
        <button type="submit" className="manual-location-btn">
          Save Manual Coordinates
        </button>
      </form>

      {coords && (
        <div className="location-summary">
          Current coordinates: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
        </div>
      )}

      {coords && (
        <iframe
          title="map"
          width="100%"
          height="200"
          style={{ borderRadius: "10px", marginTop: "10px" }}
          src={`https://maps.google.com/maps?q=${coords.lat},${coords.lng}&z=15&output=embed`}
        ></iframe>
      )}
    </div>
  );
};

export default LocationSection;
