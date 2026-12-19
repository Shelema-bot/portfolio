import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Footer.css";
import {
  FaGithub,
  FaLinkedin,
  FaTelegramPlane,
  FaTelegram,
  FaYoutube,
  FaTiktok,
  FaFacebook,
  FaEnvelope,
  FaPhoneAlt,
  FaArrowUp,
  FaTwitter,
} from "react-icons/fa";
import { useLanguage } from "../../context/LanguageContext";
import { useConsent } from "../../context/CookieConsentContext";
import BedoConsentModal, { hasBedoConsent } from "../BedoConsentModal/BedoConsentModal";

function Footer() {
  const { t } = useLanguage();
  const { openPreferences } = useConsent();
  const [bedoModalOpen, setBedoModalOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";
  const sectionHref = (hash) => (isHome ? hash : `/${hash}`);
  const handleSectionClick = (hash) => (e) => {
    if (!isHome) {
      e.preventDefault();
      navigate(`/${hash}`);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  function handleBedoClick(e) {
    e.preventDefault();
    if (hasBedoConsent()) {
      window.open(
        import.meta.env.VITE_BEDO_ACADEMY_URL || "https://bedo-academy-7unk.vercel.app/",
        "_blank",
        "noopener,noreferrer"
      );
    } else {
      setBedoModalOpen(true);
    }
  }

  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          <a href={sectionHref("#home")} onClick={handleSectionClick("#home")} className="footer-logo">
            <span className="bracket">&lt;</span>
            <span className="name">Shelema</span>
            <span className="dot">.</span>
            <span className="sub">dev</span>
            <span className="bracket"> /&gt;</span>
          </a>
          <p className="footer-bio">{t.footer.bio}</p>
          <div className="footer-status-pill">
            <span className="pulse-dot"></span>
            <span>{t.footer.status}</span>
          </div>
        </div>

        <div className="footer-links-group">
          <h2>{t.footer.quickLinks}</h2>
          <ul>
            <li>
              <a href={sectionHref("#home")} onClick={handleSectionClick("#home")}>{t.nav.home}</a>
            </li>
            <li>
              <a href={sectionHref("#about")} onClick={handleSectionClick("#about")}>{t.nav.about}</a>
            </li>
            <li>
              <a href={sectionHref("#skills")} onClick={handleSectionClick("#skills")}>{t.nav.skills}</a>
            </li>
            <li>
              <a href={sectionHref("#work")} onClick={handleSectionClick("#work")}>{t.nav.work || "Work & Projects"}</a>
            </li>
            <li>
              <a href={sectionHref("#contact")} onClick={handleSectionClick("#contact")}>{t.nav.contact}</a>
            </li>
            <li>
              <Link to="/games/zip-trail">Zip Trail Game</Link>
            </li>
            <li>
              <Link to="/privacy">{t.footer.privacyPolicy || "Privacy Policy"}</Link>
            </li>
          </ul>
        </div>

        {/* Follow Us / Social Media — horizontal 2-row grid */}
        <div className="footer-links-group">
          <h2>{t.footer.followUs || "Follow Us"}</h2>
          <div className="footer-social-grid">
            <a href="https://www.linkedin.com/in/shelema-agari-72aa40444/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn"><FaLinkedin className="icon-linkedin" /></a>
            <a href="https://github.com/Shelema-bot" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub"><FaGithub className="icon-github" /></a>
            <a href="https://t.me/ijoolleeortodoksii" target="_blank" rel="noopener noreferrer" aria-label="Telegram Channel" title="Telegram Channel"><FaTelegramPlane className="icon-telegram" /></a>
            <a href="https://t.me/ShelemaSmartBot" target="_blank" rel="noopener noreferrer" aria-label="Telegram Smart Bot" title="Telegram Smart Bot"><FaTelegram className="icon-telegram" /></a>
            <a href="https://www.youtube.com/@shelemalyrics" target="_blank" rel="noopener noreferrer" aria-label="YouTube" title="YouTube"><FaYoutube className="icon-youtube" /></a>
            <a href="https://tiktok.com/@shelema.lyrics" target="_blank" rel="noopener noreferrer" aria-label="TikTok" title="TikTok"><FaTiktok className="icon-tiktok" /></a>
            <a href="https://www.facebook.com/profile.php?id=100092282975303" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook"><FaFacebook className="icon-facebook" /></a>
            <a href="https://twitter.com/AgariShele87611" target="_blank" rel="noopener noreferrer" aria-label="Twitter/X @AgariShele87611" title="Twitter/X"><FaTwitter className="icon-twitter" /></a>
          </div>
        </div>

        {/* Direct Contact Channels */}
        <div className="footer-links-group">
          <h2>{t.footer.connect}</h2>
          <ul>
            <li>
              <a
                href="https://github.com/Shelema-bot"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                title="GitHub"
              >
                <FaGithub /> github.com/Shelema-bot
              </a>
            </li>
            <li>
              <a href="mailto:shelemaagari@gmail.com">
                <FaEnvelope /> shelemaagari@gmail.com
              </a>
            </li>
            <li>
              <a href="tel:0974007772">
                <FaPhoneAlt /> 0974007772
              </a>
            </li>
            <li>
              <a
                href="https://shelemaageri.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
              >
                🌐 shelemaageri.vercel.app
              </a>
            </li>
            <li>
              <a
                href="https://bedo-academy-7unk.vercel.app/"
                onClick={handleBedoClick}
              >
                🎓 Bedo Academy
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Learn with us CTA */}
      <div className="footer-cta">
        <p className="footer-cta-text">Want to learn with Ethiopia's finest educators?</p>
        <button
          onClick={handleBedoClick}
          className="footer-cta-btn"
          aria-label="Learn with Bedo Academy"
        >
          <span className="footer-cta-avatar" aria-hidden="true">B</span>
          Learn with us
        </button>
      </div>

      <div className="footer-bottom">
        <p className="copyright-text">
          © {new Date().getFullYear()} Shelema Ageri. {t.footer.designedBy}.
        </p>

        <p className="footer-built-with">
          Built with <span>React 19</span> · <span>Vite</span> · <span>Framer Motion</span> · Deployed on <span>Vercel</span>
        </p>

        <div className="footer-bottom-actions">
          <button
            onClick={openPreferences}
            className="footer-cookie-btn"
            aria-label="Open cookie preferences settings"
          >
            {t.footer.cookieSettings || "Cookie Settings"}
          </button>

          <Link to="/privacy" className="footer-privacy-link" aria-label="View Privacy and Cookie Policy">
            {t.footer.privacyPolicy || "Privacy Policy"}
          </Link>

          <button onClick={scrollToTop} className="back-to-top-btn" title="Back to top">
            <span>Back to Top</span>
            <FaArrowUp />
          </button>
        </div>
      </div>

      {/* Bedo Academy consent gate */}
      <BedoConsentModal
        isOpen={bedoModalOpen}
        onClose={() => setBedoModalOpen(false)}
      />
    </footer>
  );
}

export default Footer;
