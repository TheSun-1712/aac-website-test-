export const THEME_PALETTES = [
  {
    id: "brutalist",
    name: "Noir Lilac",
    tagline: "Pitch Black & Pastel Lilac",
    light: {
      bg: "#F8F5FC",
      primary: "#7E57C2",
      secondary: "#6441A5",
      editorial: "#4B2E83",
    },
    dark: {
      bg: "#050507",
      primary: "#C8A2FF",
      secondary: "#7E57C2",
      editorial: "#5E3E99",
    },
  },
  {
    id: "quantum",
    name: "Velvet Amethyst",
    tagline: "Obsidian & Radiant Violet",
    light: {
      bg: "#F5F3FA",
      primary: "#7C3AED",
      secondary: "#6D28D9",
      editorial: "#5B21B6",
    },
    dark: {
      bg: "#06050A",
      primary: "#D4B3FF",
      secondary: "#8B5CF6",
      editorial: "#6D28D9",
    },
  },
  {
    id: "monolith",
    name: "Dusk Lavender",
    tagline: "Smoked Onyx & Silver Lilac",
    light: {
      bg: "#F7F6FA",
      primary: "#6E56CF",
      secondary: "#5742AD",
      editorial: "#423087",
    },
    dark: {
      bg: "#070709",
      primary: "#DDD6FE",
      secondary: "#7C66B8",
      editorial: "#58458C",
    },
  },
];

export const DEFAULT_PALETTE = "brutalist";
export const DEFAULT_THEME_MODE = "dark";

export function getStoredTheme() {
  if (typeof window === "undefined") {
    return { palette: DEFAULT_PALETTE, mode: DEFAULT_THEME_MODE };
  }
  const savedPalette = window.localStorage.getItem("aac-palette");
  const savedMode = window.localStorage.getItem("aac-theme-mode");
  const validPalette = THEME_PALETTES.some((p) => p.id === savedPalette)
    ? savedPalette
    : DEFAULT_PALETTE;
  const validMode = savedMode === "light" || savedMode === "dark" ? savedMode : DEFAULT_THEME_MODE;
  return { palette: validPalette, mode: validMode };
}

export function applyTheme(palette, mode) {
  if (typeof document === "undefined") return;
  const validPalette = THEME_PALETTES.some((p) => p.id === palette)
    ? palette
    : DEFAULT_PALETTE;
  const validMode = mode === "light" || mode === "dark" ? mode : DEFAULT_THEME_MODE;

  document.documentElement.setAttribute("data-palette", validPalette);
  document.documentElement.setAttribute("data-theme", validMode);
  document.documentElement.style.colorScheme = validMode;

  try {
    window.localStorage.setItem("aac-palette", validPalette);
    window.localStorage.setItem("aac-theme-mode", validMode);
    window.dispatchEvent(
      new CustomEvent("aac:theme-change", { detail: { palette: validPalette, mode: validMode } })
    );
  } catch {
    // ignore storage restriction
  }
}

export function getActivePaletteMeta(paletteId, mode) {
  const pal = THEME_PALETTES.find((p) => p.id === paletteId) || THEME_PALETTES[0];
  return {
    ...pal,
    tokens: pal[mode === "light" ? "light" : "dark"],
  };
}
