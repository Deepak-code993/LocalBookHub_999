const LEGACY_KEY = "userCoords";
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
  localStorage.setItem(`${PROFILE_KEY}:${String(user.username).trim().toLowerCase()}`, JSON.stringify(user));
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
    if (scopedRaw) return JSON.parse(scopedRaw);

    const profile = getStoredUserProfile();
    if (profile?.coords) {
      localStorage.setItem(scopedKey, JSON.stringify(profile.coords));
      return profile.coords;
    }

    // One-time fallback for older data saved before per-account isolation.
    const legacyRaw = localStorage.getItem(LEGACY_KEY);
    if (!legacyRaw) return null;
    const parsed = JSON.parse(legacyRaw);
    localStorage.setItem(scopedKey, JSON.stringify(parsed));
    return parsed;
  } catch {
    return null;
  }
};

export const setStoredUserCoords = (coords) => {
  const scopedKey = getUsernameKey();
  if (!scopedKey || !coords) return;

  localStorage.setItem(scopedKey, JSON.stringify(coords));
  window.dispatchEvent(new CustomEvent(USER_COORDS_UPDATED_EVENT, { detail: coords }));
};
