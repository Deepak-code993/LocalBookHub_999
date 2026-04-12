import { useState, useEffect } from "react";

const slides = [
  {
    eyebrow: "LocalBookHub Marketplace",
    title: "Discover Affordable Books From Readers Near You",
    text: "Browse local listings, compare prices, and find books close to your area without dealing with fake demo inventory.",
    points: [
      "See nearby listings using live or manual coordinates",
      "Buy, donate, shortlist, and manage your own shelf",
      "Every listing comes from a real user account",
    ],
    stats: [
      { label: "Access", value: "Guest browsing" },
      { label: "Listings", value: "Real users only" },
      { label: "Reach", value: "Local discovery" },
    ],
  },
  {
    eyebrow: "Sell With Confidence",
    title: "Create Listings That Help Nearby Buyers Reach You Faster",
    text: "Post books for sale or donation, keep your details updated, and control your own listings from one place.",
    points: [
      "Edit your own listings whenever details change",
      "Share your current location to improve distance results",
      "Show book condition, price, contact info, and address clearly",
    ],
    stats: [
      { label: "Modes", value: "Sell + Donate" },
      { label: "Control", value: "Seller editing" },
      { label: "Contact", value: "WhatsApp ready" },
    ],
  },
  {
    eyebrow: "Built For Real Activity",
    title: "Track Shortlists, Locations, and Book Activity In One Flow",
    text: "Users can save interesting books, update profile location, and explore listings with context that actually matches the current seller data.",
    points: [
      "Shortlist books for later review",
      "See seller location details on book pages",
      "Keep account activity organized across buying and listing",
    ],
    stats: [
      { label: "Profiles", value: "Location aware" },
      { label: "Details", value: "Live seller data" },
      { label: "Experience", value: "Community focused" },
    ],
  },
];

const BannerSlider = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 1750);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="banner-slider">
      <div className="banner-slide-card">
        <div className="banner-content">
          <p className="banner-eyebrow">{slides[index].eyebrow}</p>
          <h3>{slides[index].title}</h3>
          <p className="banner-copy">{slides[index].text}</p>
          <div className="banner-points">
            {slides[index].points.map((point) => (
              <div key={point} className="banner-point">
                {point}
              </div>
            ))}
          </div>
        </div>

        <div className="banner-side-panel">
          <p className="banner-panel-title">Platform Snapshot</p>
          <div className="banner-stats">
            {slides[index].stats.map((item) => (
              <div key={item.label} className="banner-stat-card">
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BannerSlider;
