import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./BedoConsentModal.css";

const BEDO_CONSENT_KEY = "bedo_consent";
const BEDO_URL =
  import.meta.env.VITE_BEDO_ACADEMY_URL || "https://bedo-academy-7unk.vercel.app/";

/** Check if Bedo Academy consent was previously given (within 180 days). */
export function hasBedoConsent() {
  try {
    const raw = localStorage.getItem(BEDO_CONSENT_KEY);
    if (!raw) return false;
    const { accepted, expires } = JSON.parse(raw);
    return accepted === true && Date.now() < expires;
  } catch {
    return false;
  }
}

/** Save Bedo consent (180 days). */
function saveBedoConsent() {
  const expires = Date.now() + 180 * 24 * 60 * 60 * 1000;
  localStorage.setItem(BEDO_CONSENT_KEY, JSON.stringify({ accepted: true, expires }));
}

/** Navigate to Bedo Academy in a new tab. */
function openBedo() {
  window.open(BEDO_URL, "_blank", "noopener,noreferrer");
}

/**
 * BedoConsentModal
 * Props:
 *   isOpen   — boolean
 *   onClose  — called when modal is dismissed (Decline or close)
 */
export default function BedoConsentModal({ isOpen, onClose }) {
  const acceptBtnRef = useRef(null);
  const overlayRef = useRef(null);

  // Auto-focus Accept button when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => acceptBtnRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Escape key closes modal
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  // Focus trap
  function handleKeyDown(e) {
    if (e.key !== "Tab") return;
    const focusable = overlayRef.current?.querySelectorAll(
      'button, [href], input, [tabindex]:not([tabindex="-1"])'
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
  }

  function handleAccept() {
    saveBedoConsent();
    openBedo();
    onClose();
  }

  function handleDecline() {
    onClose();
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="bedo-consent-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Bedo Academy — Cookie Consent"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
          onKeyDown={handleKeyDown}
          ref={overlayRef}
        >
          <motion.div
            className="bedo-consent-card"
            initial={{ opacity: 0, y: 32, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Header */}
            <div className="bedo-consent-header">
              <span className="bedo-consent-logo">🎓</span>
              <h2 className="bedo-consent-title">Bedo Academy</h2>
            </div>

            {/* Body */}
            <p className="bedo-consent-desc">
              You're about to visit <strong>Bedo Academy</strong> — an external
              platform that may use cookies and local storage to manage your
              learning session and preferences.
            </p>
            <p className="bedo-consent-desc">
              By continuing, you agree to Bedo Academy's use of cookies for
              authentication and session management on their platform.
            </p>

            {/* What they use */}
            <div className="bedo-consent-info">
              <div className="bedo-consent-info-item">
                <span className="bedo-consent-info-dot bedo-dot-green" />
                <span>Session authentication</span>
              </div>
              <div className="bedo-consent-info-item">
                <span className="bedo-consent-info-dot bedo-dot-green" />
                <span>Learning progress tracking</span>
              </div>
              <div className="bedo-consent-info-item">
                <span className="bedo-consent-info-dot bedo-dot-purple" />
                <span>Personalised course recommendations</span>
              </div>
            </div>

            <p className="bedo-consent-note">
              Your choice is remembered for 180 days.
            </p>

            {/* Actions */}
            <div className="bedo-consent-actions">
              <button
                className="bedo-btn-decline"
                onClick={handleDecline}
                aria-label="Decline and stay on this page"
              >
                Not now
              </button>
              <button
                ref={acceptBtnRef}
                className="bedo-btn-accept"
                onClick={handleAccept}
                aria-label="Accept and open Bedo Academy"
              >
                Accept &amp; Continue →
              </button>
            </div>

            {/* Close */}
            <button
              className="bedo-consent-close"
              onClick={onClose}
              aria-label="Close modal"
            >
              ✕
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
