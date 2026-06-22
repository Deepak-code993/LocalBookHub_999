import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import RegionSelector from "../components/RegionSelector";
import { getStoredUserCoords, setStoredUserCoords, storeUserProfile } from "../utils/userCoords";
import { updateUserLocation } from "../data/userStore";

// Target accuracy in metres — keep refining until we hit this or overall timeout fires
const TARGET_ACCURACY_METERS = 50;
// How long (ms) total to keep watching before committing the best fix we have
const WATCH_TIMEOUT_MS = 30000;

const LocationSection = () => {
  const [coords, setCoords] = useState(getStoredUserCoords());
  const [accuracy, setAccuracy] = useState(null); // metres
  const [manualCoords, setManualCoords] = useState(() => {
    const nextCoords = getStoredUserCoords();
    return {
      lat: nextCoords?.lat != null ? String(nextCoords.lat) : "",
      lng: nextCoords?.lng != null ? String(nextCoords.lng) : "",
    };
  });

  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const watchIdRef = useRef(null);
  const watchTimerRef = useRef(null);
  const bestFixRef = useRef(null); // { lat, lng, acc } — most accurate fix seen so far

  const navigate = useNavigate();

  const ensureLoggedIn = () => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    if (!isLoggedIn) {
      navigate("/?auth=required&next=%2Fhome&mode=login");
      return false;
    }
    return true;
  };

  const persistCoords = (nextCoords, accuracyMeters) => {
    setCoords(nextCoords);
    setAccuracy(accuracyMeters ?? null);
    setManualCoords({
      lat: String(nextCoords.lat),
      lng: String(nextCoords.lng),
    });
    setStoredUserCoords(nextCoords);

    const username = localStorage.getItem("username") || "";
    if (username) {
      updateUserLocation(username, { coords: nextCoords })
        .then((updatedUser) => storeUserProfile(updatedUser))
        .catch(() => {});
    }
  };

  const stopWatch = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (watchTimerRef.current !== null) {
      clearTimeout(watchTimerRef.current);
      watchTimerRef.current = null;
    }
  };

  // Called when we decide to commit whatever best fix we have
  const commitBestFix = (reason) => {
    stopWatch();
    setLocationLoading(false);

    if (!bestFixRef.current) {
      setLocationError("Could not get a location fix. Try again or enter coordinates manually.");
      setStatusMsg("");
      return;
    }

    const { lat, lng, acc } = bestFixRef.current;
    persistCoords({ lat, lng }, acc);

    if (acc <= TARGET_ACCURACY_METERS) {
      setStatusMsg(`Location captured — accurate to ~${Math.round(acc)} m`);
    } else {
      setStatusMsg(
        `Best fix: ~${Math.round(acc)} m accuracy. ` +
        (reason === "timeout"
          ? "GPS timed out — for better accuracy use mobile with GPS enabled."
          : "Wi-Fi/IP triangulation used — GPS not available on this device.")
      );
    }
    setLocationError("");
  };

  const updateLocation = () => {
    if (!ensureLoggedIn()) return;

    // Geolocation is blocked on plain HTTP (except localhost)
    if (window.location.protocol !== "https:" && window.location.hostname !== "localhost") {
      setLocationError(
        "Geolocation requires a secure (HTTPS) connection. Please access this app over HTTPS."
      );
      return;
    }

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }

    // Reset everything
    stopWatch();
    bestFixRef.current = null;
    setLocationLoading(true);
    setLocationError("");
    setStatusMsg("Searching for your location…");

    // KEY FIX: Use watchPosition instead of getCurrentPosition.
    //
    // getCurrentPosition fires once. The very first fix from the GPS chip is
    // almost always inaccurate (cold start). watchPosition keeps firing as the
    // chip refines its calculation. We track the best (lowest accuracy radius)
    // fix seen and commit once it reaches TARGET_ACCURACY_METERS, or after
    // WATCH_TIMEOUT_MS we commit whatever best fix we have.
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude: lat, longitude: lng, accuracy: acc } = position.coords;

        // Only update bestFix if this reading is more accurate than the last
        if (!bestFixRef.current || acc < bestFixRef.current.acc) {
          bestFixRef.current = { lat, lng, acc };
          setStatusMsg(`Refining location… current accuracy ~${Math.round(acc)} m`);
        }

        // Good enough — commit immediately
        if (acc <= TARGET_ACCURACY_METERS) {
          commitBestFix("accurate");
        }
      },
      (error) => {
        stopWatch();
        setLocationLoading(false);
        setStatusMsg("");

        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError(
              "Location permission was denied. Enable it in your browser or device settings, then try again."
            );
            break;
          case error.POSITION_UNAVAILABLE:
            // If we have a partial fix from a prior callback, use it
            if (bestFixRef.current) {
              commitBestFix("unavailable");
            } else {
              setLocationError(
                "Location unavailable. Make sure GPS or Wi-Fi is on, or enter coordinates manually."
              );
            }
            break;
          case error.TIMEOUT:
            commitBestFix("timeout");
            break;
          default:
            setLocationError("An unknown error occurred while fetching your location.");
        }
      },
      {
        enableHighAccuracy: true, // requests GPS on mobile devices
        timeout: WATCH_TIMEOUT_MS, // per-fix timeout passed to the browser
        maximumAge: 0,             // never serve a cached position
      }
    );

    // Hard overall timeout — commit best available fix after 30 s regardless
    watchTimerRef.current = setTimeout(() => {
      commitBestFix("timeout");
    }, WATCH_TIMEOUT_MS);
  };

  const handleManualChange = (event) => {
    const { name, value } = event.target;
    setManualCoords((prev) => ({ ...prev, [name]: value }));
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

    setLocationError("");
    setStatusMsg("Manual coordinates saved.");
    persistCoords({ lat, lng }, null);
  };

  // Handle region selection from dropdown
  const handleRegionSelect = (region) => {
    setLocationError("");
    setStatusMsg(`Location set to ${region.name}`);
    persistCoords({ lat: region.lat, lng: region.lng }, null);
    setTimeout(() => setStatusMsg(""), 3000);
  };

  // Colour-code the accuracy indicator
  const accuracyColor =
    accuracy === null ? "inherit" :
    accuracy <= 50   ? "#22c55e" :
    accuracy <= 500  ? "#f59e0b" : "#ef4444";

  return (
    <div className="location-section">
      <button
        className="location-btn"
        onClick={updateLocation}
        disabled={locationLoading}
      >
        <span className="location-btn-glow" aria-hidden="true" />
        <span className="location-btn-text">
          {locationLoading ? "Locating…" : "Update Location"}
        </span>
      </button>

      {/* Live status while searching */}
      {statusMsg && (
        <div
          className="location-status"
          role={locationLoading ? "status" : "note"}
          aria-live="polite"
        >
          {statusMsg}
        </div>
      )}

      {/* Error display */}
      {locationError && (
        <div className="location-error" role="alert">
          {locationError}
        </div>
      )}

      {/* Quick Region Selector */}
      <div className="quick-region-section">
        <h3 style={{ marginBottom: "10px", fontSize: "0.95em", color: "var(--text-main)" }}>
          📍 Quick Select Region
        </h3>
        <RegionSelector onSelectRegion={handleRegionSelect} />
      </div>

      {/* Manual coordinate entry */}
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

      {/* Coordinate + accuracy summary */}
      {coords && (
        <div className="location-summary">
          <span>
            {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
          </span>
          {accuracy !== null && (
            <span style={{ marginLeft: "8px", color: accuracyColor, fontSize: "0.85em" }}>
              ± {accuracy < 1000
                  ? `${Math.round(accuracy)} m`
                  : `${(accuracy / 1000).toFixed(1)} km`}
            </span>
          )}
        </div>
      )}

      {/* OpenStreetMap embed — works without any API key */}
      {coords && (
        <iframe
          title="map"
          width="100%"
          height="200"
          style={{ borderRadius: "10px", marginTop: "10px", border: 0 }}
          src={
            `https://www.openstreetmap.org/export/embed.html` +
            `?bbox=${coords.lng - 0.005}%2C${coords.lat - 0.005}%2C${coords.lng + 0.005}%2C${coords.lat + 0.005}` +
            `&layer=mapnik&marker=${coords.lat}%2C${coords.lng}`
          }
          allowFullScreen
        />
      )}
    </div>
  );
};

export default LocationSection;
