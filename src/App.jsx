import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";
import { CookieConsentProvider } from "./context/CookieConsentContext";
import Navbar from "./Components/Navbar/Navbar";
import Home from "./Pages/Home/Home";
import About from "./Pages/About/About";
import Skills from "./Pages/Skills/Skills";
import Projects from "./Pages/Projects/Projects";
import Services from "./Pages/Services/Services";
import Experience from "./Pages/Experience/Experience";
import Contact from "./Pages/Contact/Contact";
import Footer from "./Components/Footer/Footer";
import AIAssistant from "./Components/AIAssistant/AIAssistant";
import ScrollProgress from "./Components/ScrollProgress/ScrollProgress";
import SearchModal from "./Components/SearchModal/SearchModal";
import CookieBanner from "./Components/CookieConsent/CookieConsent";
import CookiePreferencesModal from "./Components/CookieConsent/CookiePreferencesModal";
import ZipTrail from "./Pages/Games/ZipTrail/ZipTrail";
import Privacy from "./Pages/Privacy/Privacy";

function App() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <CookieConsentProvider>
      <ThemeProvider>
        <LanguageProvider>
          {/* Skip to main content — accessibility */}
          <a
            href="#main-content"
            className="skip-to-content"
            tabIndex={0}
          >
            Skip to main content
          </a>

          <CookieBanner />
          <CookiePreferencesModal />

          <Routes>
            <Route
              path="/"
              element={
                <div className="portfolio-app">
                  <ScrollProgress />
                  <Navbar onSearchOpen={() => setIsSearchOpen(true)} />

                  <main id="main-content">
                    <Home />
                    <About />
                    <Skills />
                    <div id="work" className="work-anchor" />
                    <Projects />
                    <Services />
                    <Experience />
                    <Contact />
                  </main>

                  <Footer />
                  <AIAssistant />

                  <SearchModal
                    isOpen={isSearchOpen}
                    onClose={() => setIsSearchOpen(false)}
                  />
                </div>
              }
            />
            <Route path="/games/zip-trail" element={<ZipTrail />} />
            <Route path="/privacy" element={<Privacy />} />
          </Routes>
        </LanguageProvider>
      </ThemeProvider>
    </CookieConsentProvider>
  );
}

export default App;
