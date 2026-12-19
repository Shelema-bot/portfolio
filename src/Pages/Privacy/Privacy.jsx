import { Link } from "react-router-dom";
import Navbar from "../../Components/Navbar/Navbar";
import Footer from "../../Components/Footer/Footer";
import { useDocumentSEO } from "../../hooks/useDocumentSEO";
import "./Privacy.css";

function Privacy() {
  useDocumentSEO({
    title: "Privacy & Cookie Policy | Shelema Dev",
    description:
      "Privacy and cookie policy for the portfolio website of Shelema Ageri (Shelema Dev).",
    path: "/privacy",
  });
  // Navbar requires onSearchOpen — no-op since search isn't needed on this standalone page
  const noop = () => {};

  return (
    <div className="privacy-page">
      <Navbar onSearchOpen={noop} />

      <main id="main-content" className="privacy-main">
        <div className="privacy-container">
          <div className="privacy-back">
            <Link to="/" className="privacy-back-link" aria-label="Back to home page">
              ← Back to Home
            </Link>
          </div>

          <header className="privacy-header">
            <h1 className="privacy-title">Privacy &amp; Cookie Policy</h1>
            <p className="privacy-last-updated">
              {/* TODO: Update this date whenever the policy changes */}
              Last Updated: <time dateTime="2025-01-01">January 1, 2025</time>
            </p>
          </header>

          <section className="privacy-section">
            <h2>1. What Data We Collect</h2>
            <p>
              This portfolio website is a static, client-side application hosted on
              Vercel. We collect minimal data:
            </p>
            <ul>
              <li>
                <strong>Usage data</strong> — anonymous page views and navigation
                patterns, collected only if you consent to Analytics cookies
                (powered by Vercel Analytics).
              </li>
              <li>
                <strong>Local preferences</strong> — your chosen colour theme and
                game best times are stored in your browser's localStorage only if
                you consent to Preferences cookies. This data never leaves your device.
              </li>
              <li>
                <strong>Contact form submissions</strong> — if you use the contact
                form, your message is sent directly to my email via your local mail
                client. We do not store form data on any server.
              </li>
            </ul>
            <p>
              {/* TODO: If you add a contact-form backend later, describe server-side storage here */}
            </p>
          </section>

          <section className="privacy-section">
            <h2>2. Cookies</h2>
            <p>
              We use three categories of cookies (browser localStorage entries).
              You can manage your choices at any time via the{" "}
              <strong>Cookie Settings</strong> link in the footer.
            </p>

            <h3>2.1 Necessary</h3>
            <p>
              These are always active and cannot be disabled. They store your
              cookie-consent choice (<code>cookie_consent_v1</code>) so we do not
              ask again on return visits. No personal data is included.
            </p>

            <h3>2.2 Preferences</h3>
            <p>
              Enabled only with your consent. Stores:
            </p>
            <ul>
              <li>
                <code>shelema_theme</code> — your chosen site colour theme.
              </li>
              <li>
                <code>zt_best_*</code> — your personal best times in the Zip Trail
                puzzle game, keyed by grid size.
              </li>
            </ul>
            <p>
              Withdrawing Preferences consent removes all of the above keys from
              localStorage immediately.
            </p>

            <h3>2.3 Analytics</h3>
            <p>
              Enabled only with your consent. We use{" "}
              <strong>Vercel Analytics</strong> to collect anonymous, aggregated
              page-view data. No personally identifiable information (PII) is
              collected.{" "}
              {/* TODO: Add your Vercel Analytics project ID/domain here once configured */}
            </p>
            <p>
              Vercel Analytics operates under Vercel's own privacy policy:{" "}
              <a
                href="https://vercel.com/legal/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="privacy-link"
              >
                vercel.com/legal/privacy-policy
              </a>
              .
            </p>
          </section>

          <section className="privacy-section">
            <h2>3. Third-Party Services</h2>
            <ul>
              <li>
                <strong>Vercel Analytics</strong> — anonymous usage analytics, loaded
                only after Analytics consent.{" "}
                {/* TODO: Confirm your Vercel Analytics ID and add it to the site */}
              </li>
              <li>
                <strong>GitHub</strong> — project links open github.com in a new tab.
              </li>
              <li>
                <strong>Telegram</strong> — bot links open t.me in a new tab.
              </li>
              <li>
                {/* TODO: List any other third-party services you embed or link to */}
              </li>
            </ul>
          </section>

          <section className="privacy-section">
            <h2>4. Data Retention</h2>
            <p>
              localStorage data persists until you clear your browser storage or
              withdraw the relevant consent category. Analytics data is retained
              according to Vercel's data-retention policy.
            </p>
            {/* TODO: State your specific retention period if Vercel lets you configure one */}
          </section>

          <section className="privacy-section">
            <h2>5. Your Rights</h2>
            <p>
              Depending on your jurisdiction, you may have rights including:
            </p>
            <ul>
              <li>The right to access data held about you.</li>
              <li>The right to erasure (right to be forgotten).</li>
              <li>The right to withdraw consent at any time.</li>
              <li>The right to lodge a complaint with a supervisory authority.</li>
            </ul>
            <p>
              Because this site collects no server-side personal data, most rights
              are exercised simply by clearing your browser's localStorage. For
              analytics data held by Vercel, refer to Vercel's privacy policy.
            </p>
            {/* TODO: Add jurisdiction-specific rights if required (e.g. GDPR, CCPA) */}
          </section>

          <section className="privacy-section">
            <h2>6. Contact</h2>
            <p>
              If you have questions about this policy, please contact:
            </p>
            <address className="privacy-contact">
              {/* TODO: Replace with your legal name / business name */}
              <strong>Shelema Ageri</strong><br />
              Email:{" "}
              <a href="mailto:shelemaagari@gmail.com" className="privacy-link">
                shelemaagari@gmail.com
              </a>
              <br />
              {/* TODO: Add a physical address if required by your jurisdiction */}
              Location: Addis Ababa &amp; Haramaya, Ethiopia
            </address>
          </section>

          <div className="privacy-back privacy-back--bottom">
            <Link to="/" className="privacy-back-link" aria-label="Back to home page">
              ← Back to Home
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Privacy;
