
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { apiFetch } from "@/lib/api";

const ThemeCtx = createContext({
  theme: "dark",
  setTheme: () => {},
  toggle: () => {},
  loading: true,
});

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState("dark");
  const [loading, setLoading] = useState(true);

  // ---------------------------------------------------------
  // Load saved theme
  // ---------------------------------------------------------
  useEffect(() => {
    let mounted = true;

    async function loadTheme() {
      let localTheme = "dark";

      if (typeof window !== "undefined") {
        const stored = localStorage.getItem("agrinex-theme");

        if (
          stored === "dark" ||
          stored === "light" ||
          stored === "system"
        ) {
          localTheme = stored;
        }
      }

      // Apply local value immediately so the app does not wait
      // for the backend before displaying a theme.
      if (mounted) {
        setThemeState(localTheme);
        applyTheme(localTheme);
      }

      try {
        const response = await apiFetch(
          "/api/v1/settings",
          {
            method: "GET",
          },
          "core"
        );

        const savedTheme = response?.data?.theme;

        if (
          mounted &&
          (
            savedTheme === "dark" ||
            savedTheme === "light" ||
            savedTheme === "system"
          )
        ) {
          setThemeState(savedTheme);
          applyTheme(savedTheme);

          if (typeof window !== "undefined") {
            localStorage.setItem(
              "agrinex-theme",
              savedTheme
            );
          }
        }
      } catch (error) {
        // Backend failure should not prevent the app from
        // using the locally stored theme.
        console.error(
          "Failed to load saved theme:",
          error
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadTheme();

    return () => {
      mounted = false;
    };
  }, []);

  // ---------------------------------------------------------
  // Apply theme whenever theme state changes
  // ---------------------------------------------------------
  useEffect(() => {
    applyTheme(theme);

    if (typeof window !== "undefined") {
      localStorage.setItem(
        "agrinex-theme",
        theme
      );
    }
  }, [theme]);

  // ---------------------------------------------------------
  // Change theme and save it to backend
  // ---------------------------------------------------------
  async function setTheme(themeValue) {
    if (
      themeValue !== "dark" &&
      themeValue !== "light" &&
      themeValue !== "system"
    ) {
      return;
    }

    const previousTheme = theme;

    setThemeState(themeValue);
    applyTheme(themeValue);

    if (typeof window !== "undefined") {
      localStorage.setItem(
        "agrinex-theme",
        themeValue
      );
    }

    try {
      await apiFetch(
        "/api/v1/settings",
        {
          method: "PUT",
          body: JSON.stringify({
            theme: themeValue,
          }),
        },
        "core"
      );
    } catch (error) {
      console.error(
        "Failed to save theme:",
        error
      );

      // Roll back if the backend update fails.
      setThemeState(previousTheme);
      applyTheme(previousTheme);

      if (typeof window !== "undefined") {
        localStorage.setItem(
          "agrinex-theme",
          previousTheme
        );
      }
    }
  }

  // ---------------------------------------------------------
  // Toggle Dark ↔ Light
  // ---------------------------------------------------------
  function toggle() {
    const nextTheme =
      theme === "dark"
        ? "light"
        : "dark";

    setTheme(nextTheme);
  }

  return (
    <ThemeCtx.Provider
      value={{
        theme,
        setTheme,
        toggle,
        loading,
      }}
    >
      {children}
    </ThemeCtx.Provider>
  );
}

// ---------------------------------------------------------
// Apply actual theme to <html>
// ---------------------------------------------------------
function applyTheme(theme) {
  if (typeof document === "undefined") {
    return;
  }

  const root =
    document.documentElement;

  if (theme === "dark") {
    root.classList.add("dark");
    return;
  }

  if (theme === "light") {
    root.classList.remove("dark");
    return;
  }

  // System theme
  const prefersDark =
    window.matchMedia &&
    window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;

  root.classList.toggle(
    "dark",
    prefersDark
  );
}

export const useTheme = () =>
  useContext(ThemeCtx);
