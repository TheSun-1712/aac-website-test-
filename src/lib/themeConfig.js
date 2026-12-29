export const THEME_PALETTES = [
  {
    id: "brutalist",
    name: "Brutalist Gallery",
    tagline: "Vermilion & Verdigris",
    light: {
      bg: "#F4F1EA",
      primary: "#D64226",
      secondary: "#166F5B",
      editorial: "#7A2E4B",
    },
    dark: {
      bg: "#0E1211",
      primary: "#F05A3C",
      secondary: "#2AD1A3",
      editorial: "#E06D94",
    },
  },
  {
    id: "quantum",
    name: "Quantum Press",
    tagline: "Crimson, Jade & Plum",
    light: {
      bg: "#F2F4F3",
      primary: "#C82348",
      secondary: "#0F7A65",
      editorial: "#5B3788",
    },
    dark: {
      bg: "#0E1012",
      primary: "#F43F5E",
      secondary: "#34D399",
      editorial: "#B48CFF",
    },
  },
  {
    id: "monolith",
    name: "Swiss Monolith",
    tagline: "Terracotta & Botanical Moss",
    light: {
      bg: "#F6F5F2",
      primary: "#DC532D",
      secondary: "#246B53",
      editorial: "#7A2431",
    },
    dark: {
      bg: "#101010",
      primary: "#FF6B42",
      secondary: "#3EB489",
      editorial: "#E06377",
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
