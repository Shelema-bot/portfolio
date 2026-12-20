import { useState, lazy, Suspense } from "react";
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
import ProtectedRoute from "./Components/ProtectedRoute";
import BinaryBackground from "./Components/BinaryBackground/BinaryBackground";
import ScrollReveal from "./Components/ScrollReveal/ScrollReveal";

// Lazy-load secondary and private routes to reduce initial bundle size on /
const ZipTrail = lazy(() => import("./Pages/Games/ZipTrail/ZipTrail"));
const Blog = lazy(() => import("./Pages/Blog/Blog"));
const BlogPost = lazy(() => import("./Pages/Blog/BlogPost"));
const Privacy = lazy(() => import("./Pages/Privacy/Privacy"));
const NotFound = lazy(() => import("./Pages/NotFound/NotFound"));
const AdminLogin = lazy(() => import("./Pages/Admin/AdminLogin"));
const AdminLayout = lazy(() => import("./Pages/Admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./Pages/Admin/AdminDashboard"));
const AdminProjects = lazy(() => import("./Pages/Admin/AdminProjects"));
const AdminBlog = lazy(() => import("./Pages/Admin/AdminBlog"));
const AdminSkills = lazy(() => import("./Pages/Admin/AdminSkills"));
const AdminExperience = lazy(() => import("./Pages/Admin/AdminExperience"));
const AdminProfile = lazy(() => import("./Pages/Admin/AdminProfile"));
const AdminMessages = lazy(() => import("./Pages/Admin/AdminMessages"));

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

            <Suspense fallback={<div style={{ minHeight: "100vh" }} aria-busy="true" />}>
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
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/games/zip-trail" element={<ZipTrail />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/enyuuati/login" element={<AdminLogin />} />
              <Route path="/enyuuati" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
                <Route index element={<Navigate to="/enyuuati/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="blog" element={<AdminBlog />} />
                <Route path="projects" element={<AdminProjects />} />
                <Route path="skills" element={<AdminSkills />} />
                <Route path="experience" element={<AdminExperience />} />
                <Route path="profile" element={<AdminProfile />} />
                <Route path="messages" element={<AdminMessages />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
          </LanguageProvider>
        </ThemeProvider>
      </CookieConsentProvider>
    </AdminAuthProvider>
  );
}

export default App;
