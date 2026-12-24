const storageKey = "boogilog.profile-preferences.v1";

export interface ProfilePreferences {
  displayName: string;
  profileImage: string | null;
}

const emptyPreferences: ProfilePreferences = { displayName: "", profileImage: null };

export function getProfilePreferences(): ProfilePreferences {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return { ...emptyPreferences };
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || !("displayName" in value) || typeof value.displayName !== "string" ||
      !("profileImage" in value) || (value.profileImage !== null && typeof value.profileImage !== "string")) return { ...emptyPreferences };
    return { displayName: value.displayName, profileImage: value.profileImage };
  } catch {
    return { ...emptyPreferences };
  }
}

export function saveProfilePreferences(preferences: ProfilePreferences): void {
  localStorage.setItem(storageKey, JSON.stringify({
    displayName: preferences.displayName.trim(),
    profileImage: preferences.profileImage,
  } satisfies ProfilePreferences));
}
