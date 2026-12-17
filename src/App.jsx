import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";
import { CookieConsentProvider } from "./context/CookieConsentContext";
import { AdminAuthProvider } from "./context/AdminAuthContext";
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
import AdminLogin from "./Pages/Admin/AdminLogin";
import AdminLayout from "./Pages/Admin/AdminLayout";
import AdminDashboard from "./Pages/Admin/AdminDashboard";
import AdminProjects from "./Pages/Admin/AdminProjects";
import AdminSkills from "./Pages/Admin/AdminSkills";
import AdminExperience from "./Pages/Admin/AdminExperience";
import AdminProfile from "./Pages/Admin/AdminProfile";
import AdminMessages from "./Pages/Admin/AdminMessages";
import ProtectedRoute from "./Components/ProtectedRoute";
import NotFound from "./Pages/NotFound/NotFound";
import BinaryBackground from "./Components/BinaryBackground/BinaryBackground";
import ScrollReveal from "./Components/ScrollReveal/ScrollReveal";

function App() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <AdminAuthProvider>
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
                    <BinaryBackground />
                    <ScrollProgress />
                    <Navbar onSearchOpen={() => setIsSearchOpen(true)} />

                    <main id="main-content">
                      <Home />
                      <ScrollReveal direction="up"><About /></ScrollReveal>
                      <ScrollReveal direction="up" delay={0.1}><Skills /></ScrollReveal>
                      <div id="work" className="work-anchor" />
                      <ScrollReveal direction="up"><Projects /></ScrollReveal>
                      <ScrollReveal direction="up" delay={0.1}><Services /></ScrollReveal>
                      <ScrollReveal direction="up"><Experience /></ScrollReveal>
                      <ScrollReveal direction="up" delay={0.1}><Contact /></ScrollReveal>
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
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="projects" element={<AdminProjects />} />
                <Route path="skills" element={<AdminSkills />} />
                <Route path="experience" element={<AdminExperience />} />
                <Route path="profile" element={<AdminProfile />} />
                <Route path="messages" element={<AdminMessages />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </LanguageProvider>
        </ThemeProvider>
      </CookieConsentProvider>
    </AdminAuthProvider>
  );
}

export default App;
