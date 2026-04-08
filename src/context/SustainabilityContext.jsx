import { createContext, useState, useEffect } from "react";

export const SustainabilityContext = createContext();

export const SustainabilityProvider = ({ children }) => {
  const [stats, setStats] = useState({
    booksShared: 0,
    booksReused: 0,
    co2Prevented: 0,
    treesSpared: 0,
  });

  useEffect(() => {
    const booksShared = JSON.parse(localStorage.getItem("booksListed") || "0");
    const booksReused = JSON.parse(localStorage.getItem("booksTraded") || "0");

    // Environmental impact calculations
    // Average book production = 5 kg CO2, equivalent to ~0.33 trees
    const co2 = (booksShared + booksReused) * 5;
    const trees = Math.floor((booksShared + booksReused) * 0.33);

    setStats({
      booksShared,
      booksReused,
      co2Prevented: co2,
      treesSpared: trees,
    });
  }, []);

  return (
    <SustainabilityContext.Provider value={stats}>
      {children}
    </SustainabilityContext.Provider>
  );
};
