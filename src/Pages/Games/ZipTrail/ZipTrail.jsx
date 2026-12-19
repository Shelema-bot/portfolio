import { useState } from "react";
import Navbar from "../../../Components/Navbar/Navbar.jsx";
import Footer from "../../../Components/Footer/Footer.jsx";
import SearchModal from "../../../Components/SearchModal/SearchModal.jsx";
import ZipTrailGame from "./ZipTrailGame.jsx";
import { useDocumentSEO } from "../../../hooks/useDocumentSEO.js";
import "./ZipTrail.css";

function ZipTrail() {
  useDocumentSEO({
    title: "Zip Trail Puzzle Game | Shelema Dev",
    description:
      "Play Zip Trail, an interactive path-filling logic puzzle game built with React by Shelema Ageri (Shelema Dev).",
    path: "/games/zip-trail",
  });
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <div className="zt-page">
      <Navbar onSearchOpen={() => setIsSearchOpen(true)} />

      <main id="main-content" className="zt-main">
        <div className="zt-hero">
          <div className="zt-hero-badge">Puzzle Game</div>
          <h1 className="zt-hero-title">
            Zip <span className="zt-title-accent">Trail</span>
          </h1>
          <p className="zt-hero-subtitle">
            Draw one continuous path from checkpoint&nbsp;1 to the last number, visiting
            every checkpoint in order and filling{" "}
            <strong>every cell exactly once</strong>.
          </p>
          <ul className="zt-rules">
            <li>🟣 Start at checkpoint <strong>1</strong></li>
            <li>🔢 Visit numbered checkpoints in ascending order</li>
            <li>🗺 Fill every cell — no gaps, no repeats</li>
            <li>⌨ Arrow keys to move · Backspace to undo · R to reset</li>
          </ul>
        </div>

        <ZipTrailGame />
      </main>

      <Footer />

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </div>
  );
}

export default ZipTrail;
