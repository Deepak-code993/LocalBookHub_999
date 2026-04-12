import { useState } from "react";
import { SustainabilityContext } from "./sustainabilityContextValue";

export const SustainabilityProvider = ({ children }) => {
  const [stats] = useState(() => {
    const booksShared = JSON.parse(localStorage.getItem("booksListed") || "0");
    const booksReused = JSON.parse(localStorage.getItem("booksTraded") || "0");

    const co2 = (booksShared + booksReused) * 5;
    const trees = Math.floor((booksShared + booksReused) * 0.33);

    return {
      booksShared,
      booksReused,
      co2Prevented: co2,
      treesSpared: trees,
    };
  });

  return (
    <SustainabilityContext.Provider value={stats}>
      {children}
    </SustainabilityContext.Provider>
  );
};
