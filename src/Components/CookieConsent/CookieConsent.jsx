import { Link } from "react-router-dom";
import { useConsent } from "../../context/CookieConsentContext";
import "./CookieConsent.css";

function CookieBanner() {
  const { consent, updateConsent, openPreferences } = useConsent();

  // Only show when no choice has been made yet
  if (consent !== null) return null;

  return (
    <div
      className="cookie-banner"
      role="region"
      aria-label="Cookie consent banner"
      aria-live="polite"
    >
      <div className="cookie-banner__inner">
        <div className="cookie-banner__text">
          <p className="cookie-banner__heading">🍪 We use cookies</p>
          <p className="cookie-banner__body">
            We use cookies to improve your experience and analyse site usage.
            Necessary cookies are always active. See our{" "}
            <Link to="/privacy" className="cookie-banner__link">
              Privacy & Cookie Policy
            </Link>{" "}
            for details.
          </p>
        </div>

        <div className="cookie-banner__actions">
          <button
            className="cookie-btn cookie-btn--accept"
            onClick={() =>
              updateConsent({ necessary: true, preferences: true, analytics: true })
            }
            aria-label="Accept all cookies including analytics and preferences"
          >
            Accept All
          </button>

          <button
            className="cookie-btn cookie-btn--reject"
            onClick={() =>
              updateConsent({ necessary: true, preferences: false, analytics: false })
            }
            aria-label="Reject non-essential cookies, keep only necessary cookies"
          >
            Reject Non-Essential
          </button>

          <button
            className="cookie-btn cookie-btn--manage"
            onClick={openPreferences}
            aria-label="Open cookie preferences to choose which categories to enable"
          >
            Manage Preferences
          </button>
        </div>
      </div>
    </div>
  );
}

export default CookieBanner;
