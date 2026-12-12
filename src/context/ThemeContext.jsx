import { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export const THEMES = [
  { id: "dark", label: "Dark Midnight", short: "Dark", icon: "🌙", accent: "#38bdf8" },
  { id: "light", label: "Clean Studio", short: "Light", icon: "☀️", accent: "#2563eb" },
  { id: "violet", label: "Royal Amethyst", short: "Violet", icon: "🔮", accent: "#a855f7" },
  { id: "emerald", label: "Emerald FinTech", short: "Emerald", icon: "💎", accent: "#10b981" },
  { id: "amber", label: "Sunset Amber", short: "Sunset", icon: "🌅", accent: "#f59e0b" },
];

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("shelema_theme");
    const valid = THEMES.find((t) => t.id === saved);
    return valid ? saved : "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.className = theme;
    // Only persist theme when preferences consent is granted.
    // window.__cookiePrefsAllowed is set by CookieConsentContext.
    // If consent hasn't been decided yet (function absent) we also check the
    // stored consent record so a returning user with preferences=false doesn't
    // get their theme saved on first render before the context initialises.
    const consentAllowed = typeof window.__cookiePrefsAllowed === "function"
      ? window.__cookiePrefsAllowed()
      : (() => {
          try {
            const raw = localStorage.getItem("cookie_consent_v1");
            if (!raw) return true; // first visit — no choice yet, allow
            const parsed = JSON.parse(raw);
            return parsed?.preferences === true;
          } catch {
            return true;
          }
        })();
    if (consentAllowed) {
      localStorage.setItem("shelema_theme", theme);
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const idx = THEMES.findIndex((t) => t.id === prev);
      const nextIdx = (idx + 1) % THEMES.length;
      return THEMES[nextIdx].id;
    });
  };

  const currentTheme = THEMES.find((t) => t.id === theme) || THEMES[0];

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        currentTheme,
        themes: THEMES,
        isDark: theme !== "light",
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
