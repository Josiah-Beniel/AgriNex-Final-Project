import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { apiFetch } from "@/lib/api";
import { translate } from "@/lib/i18n";
import { AuthContext } from "@/components/auth/auth-context";

const LanguageContext = createContext(null);

const DEFAULT_LANGUAGE = "en";

export function LanguageProvider({ children }) {
  const { loading: authLoading, isAuthenticated } =
    useContext(AuthContext);

  const [language, setLanguage] = useState(DEFAULT_LANGUAGE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadLanguage() {
      try {
        const response = await apiFetch("/api/v1/settings", {
          method: "GET",
        });

        const savedLanguage = response?.data?.language;

        if (
          mounted &&
          typeof savedLanguage === "string" &&
          savedLanguage.trim()
        ) {
          setLanguage(savedLanguage);
        }
      } catch (error) {
        console.error("Failed to load saved language:", error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    // Wait until AuthProvider finishes restoring authentication.
    if (authLoading) {
      return;
    }

    // Not logged in: don't call protected settings API.
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    setLoading(true);
    loadLanguage();

    return () => {
      mounted = false;
    };
  }, [authLoading, isAuthenticated]);

  async function changeLanguage(newLanguage) {
    if (!newLanguage || newLanguage === language) {
      return;
    }

    const previousLanguage = language;

    // Update UI immediately.
    setLanguage(newLanguage);

    // Only save to backend when authenticated.
    if (!isAuthenticated) {
      return;
    }

    try {
      await apiFetch("/api/v1/settings", {
        method: "PUT",
        body: JSON.stringify({
          language: newLanguage,
        }),
      });
    } catch (error) {
      console.error("Failed to save language:", error);

      // Restore previous language if backend update fails.
      setLanguage(previousLanguage);

      throw error;
    }
  }

  function t(key) {
    return translate(language, key);
  }

  const value = useMemo(
    () => ({
      language,
      changeLanguage,
      t,
      loading,
    }),
    [language, loading, isAuthenticated]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error(
      "useLanguage must be used inside a LanguageProvider."
    );
  }

  return context;
}