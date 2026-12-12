import { useState } from "react";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";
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

function App() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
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
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
