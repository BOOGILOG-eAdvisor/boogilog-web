export type CharacterPreset = "campus" | "creative" | "stage";
export type CharacterPalette = "sage" | "rose" | "blue";
export type CharacterAccessory = "none" | "book" | "flower" | "headphones";

export interface CharacterPreferences {
  preset: CharacterPreset;
  palette: CharacterPalette;
  accessory: CharacterAccessory;
}

export const defaultCharacterPreferences: CharacterPreferences = { preset: "campus", palette: "sage", accessory: "none" };
const validPresets: CharacterPreset[] = ["campus", "creative", "stage"];
const validPalettes: CharacterPalette[] = ["sage", "rose", "blue"];
const validAccessories: CharacterAccessory[] = ["none", "book", "flower", "headphones"];

function storageKey(userId: number): string { return `boogilog.character-preferences.v1.${userId}`; }

export function readCharacterPreferences(userId: number): CharacterPreferences {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return { ...defaultCharacterPreferences };
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || !("preset" in value) || !validPresets.includes(value.preset as CharacterPreset) ||
      !("palette" in value) || !validPalettes.includes(value.palette as CharacterPalette) ||
      !("accessory" in value) || !validAccessories.includes(value.accessory as CharacterAccessory)) return { ...defaultCharacterPreferences };
    return { preset: value.preset as CharacterPreset, palette: value.palette as CharacterPalette, accessory: value.accessory as CharacterAccessory };
  } catch {
    return { ...defaultCharacterPreferences };
  }
}

export function writeCharacterPreferences(userId: number, preferences: CharacterPreferences): void {
  localStorage.setItem(storageKey(userId), JSON.stringify(preferences));
}

