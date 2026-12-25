export const THEMES = { violet: "#7c5cfc", pink: "#c73a6e", teal: "#0e7490" } as const;
export type ThemeName = keyof typeof THEMES;
const KEY = "triptogether:theme";

export function savedTheme(): ThemeName {
  try {
    const t = window.localStorage.getItem(KEY);
    return t && t in THEMES ? (t as ThemeName) : "violet";
  } catch {
    return "violet";
  }
}

export function applyTheme(name: ThemeName) {
  document.documentElement.style.setProperty("--primary", THEMES[name]);
  try {
    window.localStorage.setItem(KEY, name);
  } catch {}
}
