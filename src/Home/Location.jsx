import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getStoredUserCoords, setStoredUserCoords } from "../utils/userCoords";
import { updateUserLocation } from "../data/userStore";

const LocationSection = () => {
  const [coords, setCoords] = useState(getStoredUserCoords());
  const navigate = useNavigate();

  const updateLocation = () => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    if (!isLoggedIn) {
      navigate("/?auth=required&next=%2Fhome&mode=login");
      return;
    }

    navigator.geolocation.getCurrentPosition((position) => {
      const nextCoords = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };
      setCoords(nextCoords);
      setStoredUserCoords(nextCoords);
      const username = localStorage.getItem("username") || "";
      if (username) {
        updateUserLocation(username, { coords: nextCoords }).catch(() => {});
      }
    });
  };

  return (
    <div className="location-section">
      <button className="location-btn" onClick={updateLocation}>
        <span className="location-btn-glow" aria-hidden="true"></span>
        <span className="location-btn-text">Update Location</span>
      </button>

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
