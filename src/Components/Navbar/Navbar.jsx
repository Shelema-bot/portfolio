import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaBars,
  FaTimes,
  FaFileAlt,
  FaSun,
  FaMoon,
  FaGlobe,
  FaSearch,
} from "react-icons/fa";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import profilePhoto from "../../assets/input_file_0.png";
import cvPdf from "../../assets/Shelema_Ageri_CV.pdf";

function Navbar({ onSearchOpen }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const [worksDropdownOpen, setWorksDropdownOpen] = useState(false);

  const { theme, setTheme, currentTheme, themes } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";

  // On sub-pages, section links navigate to /#section instead of #section
  const sectionHref = (hash) => (isHome ? hash : `/${hash}`);
  const handleSectionClick = (hash) => (e) => {
    setMenuOpen(false);
    setWorksDropdownOpen(false);
    if (!isHome) {
      e.preventDefault();
      navigate(`/${hash}`);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }

      // Update active section based on scroll position
      const sections = [
        "home",
        "about",
        "skills",
        "projects",
        "services",
        "experience",
        "contact",
      ];
      const scrollPosition = window.scrollY + 220;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Global keyboard shortcut: Ctrl+K or "/" opens search
  useEffect(() => {
    const handleSearchShortcut = (e) => {
      // "/" key — skip when focused inside an input/textarea
      if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)
      ) {
        e.preventDefault();
        onSearchOpen?.();
        return;
      }
      // Ctrl+K
      if (e.key === "k" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        onSearchOpen?.();
      }
    };
    document.addEventListener("keydown", handleSearchShortcut);
    return () => document.removeEventListener("keydown", handleSearchShortcut);
  }, [onSearchOpen]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest(".lang-switcher")) {
        setLangDropdownOpen(false);
      }
      if (!e.target.closest(".theme-switcher")) {
        setThemeDropdownOpen(false);
      }
      if (!e.target.closest(".nav-dropdown-item")) {
        setWorksDropdownOpen(false);
      }
      if (
        !e.target.closest(".navbar-bottom-row") &&
        !e.target.closest(".menu-toggle")
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, []);

  const navLinks = [
    { name: t.nav.home, href: "#home", id: "home" },
    { name: t.nav.about, href: "#about", id: "about" },
    { name: t.nav.skills, href: "#skills", id: "skills" },
    { name: t.nav.work || "Work & Projects", href: "#work", id: "work" },
    { name: t.nav.contact, href: "#contact", id: "contact" },
  ];

  const languages = [
    { code: "en", label: "English", short: "EN" },
    { code: "om", label: "Afaan Oromoo", short: "OM" },
    { code: "am", label: "አማርኛ", short: "AM" },
  ];

  const currentLang = languages.find((l) => l.code === lang) || languages[0];

  const handleDownloadCV = async (e) => {
    e.preventDefault();
    setMenuOpen(false);
    try {
      const response = await fetch(cvPdf);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = "Shelema_Ageri_CV.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(cvPdf, "_blank");
    }
  };

  return (
    <>
      <header className={`navbar-wrapper ${scrolled ? "scrolled" : ""}`}>
        {/* ROW 1: Brand Logo on Left, Language / Theme / Resume on Right (As pictured) */}
        <div className="navbar-top-row">
          <div className="navbar-top-container">
            {/* Brand Logo with Rounded Photo Avatar */}
            <a
              href={sectionHref("#home")}
              className="logo"
              onClick={(e) => {
                setMenuOpen(false);
                setLangDropdownOpen(false);
                if (!isHome) { e.preventDefault(); navigate("/#home"); }
              }}
            >
              <div className="logo-avatar-frame">
                <img
                  src={profilePhoto}
                  alt="Shelema Ageri — Shelema Dev logo"
                  width="38"
                  height="38"
                  decoding="async"
                  className="logo-avatar"
                />
              </div>
              <span className="logo-text">Shelema</span>
              <span className="logo-dot">.</span>
              <span className="logo-highlight">dev</span>
            </a>

            {/* Row 1 Actions: Language, Theme, Resume CV, Mobile Toggle */}
            <div className="navbar-top-controls">
              {/* Language Switcher Selector (Top Bar) */}
              <div className="lang-switcher">
                <button
                  className="lang-btn"
                  onClick={() => {
                    setLangDropdownOpen(!langDropdownOpen);
                    setMenuOpen(false);
                  }}
                  aria-label="Select Language"
                  title="Select Language"
                >
                  <FaGlobe className="lang-icon" />
                  <span className="lang-current">{currentLang.short}</span>
                </button>

                {langDropdownOpen && (
                  <div className="lang-dropdown">
                    {languages.map((l) => (
                      <button
                        key={l.code}
                        className={`lang-option ${lang === l.code ? "active" : ""}`}
                        onClick={() => {
                          setLang(l.code);
                          setLangDropdownOpen(false);
                        }}
                      >
                        <span className="lang-code-tag">{l.short}</span>
                        <span className="lang-name-tag">{l.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Multi-Theme Selector: Dark, Light, Violet, Emerald, Amber */}
              <div className="theme-switcher">
                <button
                  className="theme-toggle-btn"
                  onClick={() => {
                    setThemeDropdownOpen(!themeDropdownOpen);
                    setLangDropdownOpen(false);
                  }}
                  aria-label="Select Theme Mode"
                  title={`Current Theme: ${currentTheme.label} (Click to change)`}
                >
                  <span className="theme-current-emoji">{currentTheme.icon}</span>
                </button>

                {themeDropdownOpen && (
                  <div className="theme-dropdown">
                    <div className="theme-dropdown-header">
                      <span>Themes</span>
                    </div>
                    {themes.map((th) => (
                      <button
                        key={th.id}
                        className={`theme-option ${theme === th.id ? "active" : ""}`}
                        onClick={() => {
                          setTheme(th.id);
                          setThemeDropdownOpen(false);
                        }}
                      >
                        <span className="theme-option-emoji">{th.icon}</span>
                        <span className="theme-option-name">{th.label}</span>
                        <span
                          className="theme-color-chip"
                          style={{ backgroundColor: th.accent }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Search Button */}
              <button
                className="navbar-search-btn"
                onClick={() => {
                  setMenuOpen(false);
                  setLangDropdownOpen(false);
                  onSearchOpen?.();
                }}
                aria-label="Open search (Ctrl+K)"
                title="Search (Ctrl+K or /)"
              >
                <FaSearch className="search-btn-icon" />
                <span className="search-btn-label">Search</span>
                <kbd className="search-btn-kbd">⌘K</kbd>
              </button>

              {/* Desktop CV Download - Hidden on Mobile */}
              <a
                href={cvPdf}
                download="Shelema_Ageri_CV.pdf"
                onClick={handleDownloadCV}
                target="_blank"
                rel="noopener noreferrer"
                className="desktop-cv-btn"
              >
                <FaFileAlt /> {t.nav.resumeBtn}
              </a>

              {/* Mobile Hamburger Toggle */}
              <button
                className="menu-toggle"
                onClick={() => {
                  setMenuOpen(!menuOpen);
                  setLangDropdownOpen(false);
                }}
                aria-label="Toggle navigation menu"
              >
                {menuOpen ? <FaTimes /> : <FaBars />}
              </button>
            </div>
          </div>
        </div>

        {/* ROW 2: Clean Navigation Links Bar */}
        <nav className={`navbar-bottom-row ${menuOpen ? "mobile-active" : ""}`}>
          <div className="navbar-bottom-container">
            <ul className="nav-links">
              <li>
                <a
                  href={sectionHref("#home")}
                  className={isHome && activeSection === "home" ? "active" : ""}
                  onClick={handleSectionClick("#home")}
                >
                  {t.nav.home}
                </a>
              </li>

              <li>
                <a
                  href={sectionHref("#about")}
                  className={isHome && activeSection === "about" ? "active" : ""}
                  onClick={handleSectionClick("#about")}
                >
                  {t.nav.about}
                </a>
              </li>

              <li>
                <a
                  href={sectionHref("#skills")}
                  className={isHome && activeSection === "skills" ? "active" : ""}
                  onClick={handleSectionClick("#skills")}
                >
                  {t.nav.skills}
                </a>
              </li>

              {/* Works & Projects Dropdown: Collapsed to ONE Navbar Item */}
              <li
                className="nav-dropdown-item"
                onMouseEnter={() => setWorksDropdownOpen(true)}
                onMouseLeave={() => setWorksDropdownOpen(false)}
              >
                <button
                  type="button"
                  className={`nav-dropdown-trigger-btn ${
                    ["projects", "services", "experience"].includes(activeSection)
                      ? "active"
                      : ""
                  }`}
                  onClick={() => setWorksDropdownOpen((prev) => !prev)}
                  aria-haspopup="true"
                  aria-expanded={worksDropdownOpen}
                >
                  <span>{t.nav.work || "Works & Projects"}</span>
                </button>

                {/* Dropdown Menu displaying the 3 distinct files/sections */}
                <AnimatePresence>
                  {worksDropdownOpen && (
                    <motion.div
                      className="nav-dropdown-menu"
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                    >
                      <a
                        href={sectionHref("#projects")}
                        className={`dropdown-option ${isHome && activeSection === "projects" ? "active" : ""}`}
                        onClick={handleSectionClick("#projects")}
                      >
                        <span className="dropdown-item-icon">🚀</span>
                        <div className="dropdown-item-content">
                          <span className="dropdown-item-title">{t.nav.projects}</span>
                          <span className="dropdown-item-desc">Slideshow Showcase</span>
                        </div>
                      </a>

                      <a
                        href={sectionHref("#services")}
                        className={`dropdown-option ${isHome && activeSection === "services" ? "active" : ""}`}
                        onClick={handleSectionClick("#services")}
                      >
                        <span className="dropdown-item-icon">🛠️</span>
                        <div className="dropdown-item-content">
                          <span className="dropdown-item-title">{t.nav.services}</span>
                          <span className="dropdown-item-desc">Web Dev, Payment API, Bots</span>
                        </div>
                      </a>

                      <a
                        href={sectionHref("#experience")}
                        className={`dropdown-option ${isHome && activeSection === "experience" ? "active" : ""}`}
                        onClick={handleSectionClick("#experience")}
                      >
                        <span className="dropdown-item-icon">💼</span>
                        <div className="dropdown-item-content">
                          <span className="dropdown-item-title">{t.nav.experience}</span>
                          <span className="dropdown-item-desc">Work History & Education</span>
                        </div>
                      </a>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>

              <li>
                <Link
                  to="/blog"
                  className={`nav-route-link ${
                    location.pathname === "/blog" || location.pathname.startsWith("/blog/")
                      ? "active"
                      : ""
                  }`}
                  onClick={() => setMenuOpen(false)}
                >
                  {t.nav.blog || "Blog"}
                </Link>
              </li>

              <li>
                <Link
                  to="/games/zip-trail"
                  className={`nav-route-link ${location.pathname === "/games/zip-trail" ? "active" : ""}`}
                  onClick={() => setMenuOpen(false)}
                >
                  {t.nav.games || "Games"}
                </Link>
              </li>

              <li>
                <a
                  href={sectionHref("#contact")}
                  className={isHome && activeSection === "contact" ? "active" : ""}
                  onClick={handleSectionClick("#contact")}
                >
                  {t.nav.contact}
                </a>
              </li>

              <li className="mobile-cv-item">
                <a
                  href={cvPdf}
                  download="Shelema_Ageri_CV.pdf"
                  onClick={handleDownloadCV}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary nav-cv-btn"
                >
                  <FaFileAlt /> {t.nav.resumeBtn}
                </a>
              </li>

              {/* Mobile Dedicated Language Selector inside Menu */}
              <li className="mobile-lang-item">
                <div className="mobile-lang-header">
                  <FaGlobe className="mobile-lang-icon" />
                  <span>{t.nav.langSelect || "Language"}</span>
                </div>
                <div className="mobile-lang-grid">
                  {languages.map((l) => (
                    <button
                      key={l.code}
                      className={`mobile-lang-chip ${lang === l.code ? "active" : ""}`}
                      onClick={() => {
                        setLang(l.code);
                        setMenuOpen(false);
                      }}
                    >
                      <span className="chip-code">{l.short}</span>
                      <span className="chip-name">{l.label}</span>
                    </button>
                  ))}
                </div>
              </li>
            </ul>
          </div>
        </nav>
      </header>

      {/* Backdrop for Mobile Navigation */}
      {menuOpen && (
        <div
          className="mobile-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}

export default Navbar;
