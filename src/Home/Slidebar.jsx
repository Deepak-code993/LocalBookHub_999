import { useState, useEffect } from "react";

const images = [
  "https://images.unsplash.com/photo-1495446815901-a7297e633e8d",
  "https://images.unsplash.com/photo-1512820790803-83ca734da794",
  "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f"
];

const BannerSlider = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 1750);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="banner-slider">
      <img src={images[index]} alt="banner" />
    </div>
  );
};

export default BannerSlider;
