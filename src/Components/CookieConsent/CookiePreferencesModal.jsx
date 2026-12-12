import { useState, useEffect, useRef } from "react";
import { useConsent } from "../../context/CookieConsentContext";
import "./CookiePreferencesModal.css";

function CookiePreferencesModal() {
  const { isPreferencesOpen, closePreferences, updateConsent, consent } = useConsent();

  const [prefsEnabled, setPrefsEnabled] = useState(
    consent?.preferences ?? true
  );
  const [analyticsEnabled, setAnalyticsEnabled] = useState(
    consent?.analytics ?? false
  );

  // Sync local state when modal reopens
  useEffect(() => {
    if (isPreferencesOpen) {
      setPrefsEnabled(consent?.preferences ?? true);
      setAnalyticsEnabled(consent?.analytics ?? false);
    }
  }, [isPreferencesOpen, consent]);

  // Focus trap
  const modalRef = useRef(null);
  const firstFocusRef = useRef(null);

  useEffect(() => {
    if (!isPreferencesOpen) return;

    // Move focus into modal
    firstFocusRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        closePreferences();
        return;
      }
      if (e.key !== "Tab") return;

      const focusable = modalRef.current?.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isPreferencesOpen, closePreferences]);

  if (!isPreferencesOpen) return null;

  const handleSave = () => {
    updateConsent({
      necessary: true,
      preferences: prefsEnabled,
      analytics: analyticsEnabled,
    });
  };

  return (
    <div
      className="cpm-overlay"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) closePreferences();
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Cookie Preferences"
        className="cpm-modal"
      >
        <div className="cpm-header">
          <h2 className="cpm-title" id="cpm-title">Cookie Preferences</h2>
          <button
            className="cpm-close-btn"
            onClick={closePreferences}
            aria-label="Close cookie preferences dialog"
          >
            ✕
          </button>
        </div>

        <p className="cpm-description">
          Choose which cookies you allow. Necessary cookies cannot be disabled
          as they are required for the site to function.
        </p>

        <ul className="cpm-toggle-list" aria-labelledby="cpm-title">
          {/* Necessary — always on */}
          <li className="cpm-toggle-row">
            <div className="cpm-toggle-info">
              <span className="cpm-toggle-label">Necessary</span>
              <span className="cpm-toggle-desc">
                Core site functionality. Cannot be disabled.
              </span>
            </div>
            <div className="cpm-toggle-control">
              <button
                role="switch"
                aria-checked="true"
                disabled
                className="cpm-toggle cpm-toggle--on cpm-toggle--disabled"
                aria-label="Necessary cookies — always enabled"
                ref={firstFocusRef}
              >
                <span className="cpm-toggle__thumb" />
              </button>
              <span className="cpm-toggle-status">Always on</span>
            </div>
          </li>

          {/* Preferences */}
          <li className="cpm-toggle-row">
            <div className="cpm-toggle-info">
              <span className="cpm-toggle-label">Preferences</span>
              <span className="cpm-toggle-desc">
                Saves your theme choice and game best times across visits.
              </span>
            </div>
            <div className="cpm-toggle-control">
              <button
                role="switch"
                aria-checked={prefsEnabled}
                className={`cpm-toggle ${prefsEnabled ? "cpm-toggle--on" : ""}`}
                onClick={() => setPrefsEnabled((v) => !v)}
                aria-label={`Preferences cookies — currently ${prefsEnabled ? "enabled" : "disabled"}`}
              >
                <span className="cpm-toggle__thumb" />
              </button>
              <span className="cpm-toggle-status">
                {prefsEnabled ? "On" : "Off"}
              </span>
            </div>
          </li>

          {/* Analytics */}
          <li className="cpm-toggle-row">
            <div className="cpm-toggle-info">
              <span className="cpm-toggle-label">Analytics</span>
              <span className="cpm-toggle-desc">
                Vercel Analytics — anonymous page-view data to improve the site.
              </span>
            </div>
            <div className="cpm-toggle-control">
              <button
                role="switch"
                aria-checked={analyticsEnabled}
                className={`cpm-toggle ${analyticsEnabled ? "cpm-toggle--on" : ""}`}
                onClick={() => setAnalyticsEnabled((v) => !v)}
                aria-label={`Analytics cookies — currently ${analyticsEnabled ? "enabled" : "disabled"}`}
              >
                <span className="cpm-toggle__thumb" />
              </button>
              <span className="cpm-toggle-status">
                {analyticsEnabled ? "On" : "Off"}
              </span>
            </div>
          </li>
        </ul>

        <div className="cpm-footer">
          <button
            className="cpm-btn cpm-btn--cancel"
            onClick={closePreferences}
            aria-label="Cancel and close cookie preferences without saving"
          >
            Cancel
          </button>
          <button
            className="cpm-btn cpm-btn--save"
            onClick={handleSave}
            aria-label="Save your cookie preferences"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
}

export default CookiePreferencesModal;
