import { createContext, useContext, useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "cookie_consent_v1";

const CookieConsentContext = createContext(null);

export function CookieConsentProvider({ children }) {
  const [consent, setConsent] = useState(null);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);

  // Update the global helper whenever consent changes
  useEffect(() => {
    window.__cookiePrefsAllowed = () => consent?.preferences === true;
  }, [consent]);

  // On mount: restore previously saved consent
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setConsent(parsed);
        // Re-inject analytics if it was previously accepted
        if (parsed.analytics === true) {
          import("@vercel/analytics").then(({ inject }) => {
            inject();
          }).catch(() => {});
        }
      }
    } catch {
      // Corrupted data — treat as first visit
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const updateConsent = useCallback(({ necessary, preferences, analytics }) => {
    const record = {
      version: 1,
      timestamp: new Date().toISOString(),
      necessary: true, // always on
      preferences: Boolean(preferences),
      analytics: Boolean(analytics),
    };

    // If preferences consent is being withdrawn, clean up preference data
    if (!preferences) {
      localStorage.removeItem("shelema_theme");
      const keysToDelete = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && /^zt_best_/.test(key)) {
          keysToDelete.push(key);
        }
      }
      keysToDelete.forEach((k) => localStorage.removeItem(k));
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    setConsent(record);
    setIsPreferencesOpen(false);

    // Load analytics only after consent
    if (analytics) {
      import("@vercel/analytics").then(({ inject }) => {
        inject();
      }).catch(() => {});
    }
  }, []);

  const openPreferences = useCallback(() => {
    setIsPreferencesOpen(true);
  }, []);

  const closePreferences = useCallback(() => {
    setIsPreferencesOpen(false);
  }, []);

  return (
    <CookieConsentContext.Provider
      value={{ consent, updateConsent, openPreferences, closePreferences, isPreferencesOpen }}
    >
      {children}
    </CookieConsentContext.Provider>
  );
}

export function useConsent() {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error("useConsent must be used within a CookieConsentProvider");
  }
  return ctx;
}

export default CookieConsentProvider;
