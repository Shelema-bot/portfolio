import { useState } from "react";
import { Link } from "react-router-dom";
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
          <a href="#home" className="footer-logo">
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
          <h4>{t.footer.quickLinks}</h4>
          <ul>
            <li>
              <a href="#home">{t.nav.home}</a>
            </li>
            <li>
              <a href="#about">{t.nav.about}</a>
            </li>
            <li>
              <a href="#skills">{t.nav.skills}</a>
            </li>
            <li>
              <a href="#work">{t.nav.work || "Work & Projects"}</a>
            </li>
            <li>
              <a href="#contact">{t.nav.contact}</a>
            </li>
            <li>
              <Link to="/privacy">{t.footer.privacyPolicy || "Privacy Policy"}</Link>
            </li>
          </ul>
        </div>

        {/* Follow Us / Social Media */}
        <div className="footer-links-group">
          <h4>{t.footer.followUs || "Follow Us"}</h4>
          <ul className="footer-social-list">
            <li>
              <a
                href="https://www.linkedin.com/in/shelema-agari-72aa40444/?lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_view_base_contact_details%3B9CskwHofQQ%2BfhdreaeLRiw%3D%3D"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                <FaLinkedin className="icon-linkedin" />
              </a>
            </li>
            <li>
              <a
                href="https://t.me/ijoolleeortodoksii"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Telegram Channel"
                title="Telegram Channel"
              >
                <FaTelegramPlane className="icon-telegram" />
              </a>
            </li>
            <li>
              <a
                href="https://t.me/ShelemaSmartBot"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Telegram Smart Bot"
                title="Telegram Smart Bot"
              >
                <FaTelegram className="icon-telegram" />
              </a>
            </li>
            <li>
              <a
                href="http://www.youtube.com/@shelemalyrics"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                title="YouTube"
              >
                <FaYoutube className="icon-youtube" />
              </a>
            </li>
            <li>
              <a
                href="https://tiktok.com/@shelema.lyrics"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                title="TikTok"
              >
                <FaTiktok className="icon-tiktok" />
              </a>
            </li>
            <li>
              <a
                href="https://www.facebook.com/profile.php?id=100092282975303"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                title="Facebook"
              >
                <FaFacebook className="icon-facebook" />
              </a>
            </li>
            <li>
              <a href="https://twitter.com/AgariShele87611" target="_blank" rel="noopener noreferrer"
                 aria-label="Twitter/X" title="Twitter/X">
                <FaTwitter className="icon-twitter" />
              </a>
            </li>
          </ul>
        </div>

        {/* Direct Contact Channels */}
        <div className="footer-links-group">
          <h4>{t.footer.connect}</h4>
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
                href="https://shelema-ageri-portfolio-versio-1.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
              >
                🌐 shelema-ageri-portfolio-versio-1.vercel.app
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
