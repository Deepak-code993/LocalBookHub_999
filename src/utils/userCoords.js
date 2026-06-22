const PROFILE_KEY = "userProfile";
export const USER_COORDS_UPDATED_EVENT = "localbookhub:user-coords-updated";

const getUsernameKey = () => {
  const username = (localStorage.getItem("username") || "").trim().toLowerCase();
  return username ? `userCoords:${username}` : "";
};

const getProfileKey = () => {
  const username = (localStorage.getItem("username") || "").trim().toLowerCase();
  return username ? `${PROFILE_KEY}:${username}` : "";
};

export const storeUserProfile = (user) => {
  if (!user?.username) return;
  localStorage.setItem(
    `${PROFILE_KEY}:${String(user.username).trim().toLowerCase()}`,
    JSON.stringify(user)
  );
};

export const getStoredUserProfile = () => {
  const profileKey = getProfileKey();
  if (!profileKey) return null;

  try {
    const raw = localStorage.getItem(profileKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const getStoredUserCoords = () => {
  const scopedKey = getUsernameKey();
  if (!scopedKey) return null;

  try {
    const scopedRaw = localStorage.getItem(scopedKey);
    if (scopedRaw) {
      const parsed = JSON.parse(scopedRaw);
      // FIX 1: Validate that parsed value is actually a coords object, not corrupted data
      if (parsed && typeof parsed.lat === "number" && typeof parsed.lng === "number") {
        return parsed;
      }
    }

    // Fallback: try to hydrate from stored user profile
    const profile = getStoredUserProfile();
    if (profile?.coords) {
      localStorage.setItem(scopedKey, JSON.stringify(profile.coords));
      return profile.coords;
    }
  } catch {
    // FIX 2: Clear corrupted entry so it doesn't block future reads
    try {
      localStorage.removeItem(getUsernameKey());
    } catch {
      // ignore
    }
    return null;
  }

  return null;
};

export const setStoredUserCoords = (coords) => {
  const scopedKey = getUsernameKey();
  if (!scopedKey || !coords) return;

  // FIX 3: Validate coords before storing to prevent saving bad data
  if (typeof coords.lat !== "number" || typeof coords.lng !== "number") {
    console.warn("setStoredUserCoords: invalid coords object", coords);
    return;
  }

  localStorage.setItem(scopedKey, JSON.stringify(coords));

  // FIX 4: Also sync coords into the stored user profile so both sources stay consistent
  try {
    const profileKey = getProfileKey();
    if (profileKey) {
      const raw = localStorage.getItem(profileKey);
      if (raw) {
        const profile = JSON.parse(raw);
        profile.coords = coords;
        localStorage.setItem(profileKey, JSON.stringify(profile));
      }
    }
  } catch {
    // Non-critical — scoped key is already saved above
  }

  window.dispatchEvent(new CustomEvent(USER_COORDS_UPDATED_EVENT, { detail: coords }));
};
