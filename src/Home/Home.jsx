import { useEffect, useState } from "react";
import TopNavbar from "./Topnavbar";
import SearchBar from "./Searchbar";
import BannerSlider from "./Slidebar";
import LocationSection from "./Location";
import BookRow from "./Bookrow";
import "./home.css";

const Home = () => {
  const username = localStorage.getItem("username") || "";
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const [welcomeText, setWelcomeText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fullText = isLoggedIn
      ? `Welcome back to LocalBookHub, ${username}`
      : "Welcome to LocalBookHub, explore as a guest";
    let index = 0;

    const typing = setInterval(() => {
      index += 1;
      setWelcomeText(fullText.slice(0, index));
      if (index >= fullText.length) {
        clearInterval(typing);
      }
    }, 40);

    return () => clearInterval(typing);
  }, [isLoggedIn, username]);

  return (
    <div className="home-page">
      <div className="welcome-corner">{welcomeText}</div>
      <TopNavbar />
      {!isLoggedIn && (
        <div className="guest-banner">
          <strong>Guest mode:</strong> you can browse every listing freely. We only ask for an account when you want to buy, sell, shortlist, or open your profile.
        </div>
      )}
      <SearchBar value={searchQuery} onChange={setSearchQuery} />
      <BannerSlider />
      <LocationSection />

      {searchQuery.trim() ? (
        <BookRow title="Search Results" query={searchQuery} />
      ) : (
        <>
          <BookRow title="Nearby Books - Row 1" />
          <BookRow title="Trending Books" />
          <BookRow title="New Listings" />
          <BookRow title="Best Deals" />
          <BookRow title="Recommended" />
        </>
      )}
    </div>
  );
};

export default Home;
