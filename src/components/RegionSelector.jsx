import { useState, useRef, useEffect } from "react";
import { searchRegions, getRegionByName } from "../data/regions";
import "./RegionSelector.css";

const RegionSelector = ({ onSelectRegion, selectedRegionName = "" }) => {
  const [query, setQuery] = useState(selectedRegionName);
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState([]);
  const containerRef = useRef(null);

  // Update results when query changes
  useEffect(() => {
    if (query.trim().length > 0) {
      setResults(searchRegions(query));
    } else {
      setResults([]);
    }
  }, [query]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    setQuery(e.target.value);
    setIsOpen(true);
  };

  const handleSelectRegion = (region) => {
    setQuery(region.name);
    setIsOpen(false);
    onSelectRegion(region);
  };

  return (
    <div className="region-selector" ref={containerRef}>
      <input
        type="text"
        className="region-selector-input"
        placeholder="Search city or region... (e.g., Delhi, Mumbai)"
        value={query}
        onChange={handleInputChange}
        onFocus={() => setIsOpen(true)}
        autoComplete="off"
      />

      {isOpen && results.length > 0 && (
        <div className="region-selector-dropdown">
          <div className="region-selector-results">
            {results.slice(0, 10).map((region, index) => (
              <button
                key={index}
                type="button"
                className="region-selector-item"
                onClick={() => handleSelectRegion(region)}
              >
                <span className="region-name">{region.name}</span>
                <span className="region-state">{region.state}</span>
                <span className="region-coords">
                  {region.lat.toFixed(4)}, {region.lng.toFixed(4)}
                </span>
              </button>
            ))}
          </div>
          {results.length > 10 && (
            <div className="region-selector-count">
              +{results.length - 10} more cities
            </div>
          )}
        </div>
      )}

      {isOpen && query.trim().length > 0 && results.length === 0 && (
        <div className="region-selector-no-results">
          No regions found for "{query}"
        </div>
      )}
    </div>
  );
};

export default RegionSelector;
