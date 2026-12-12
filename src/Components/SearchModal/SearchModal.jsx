import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "./SearchModal.css";
import { searchableItems } from "../../data/projects";
import { FaSearch, FaTimes, FaExternalLinkAlt, FaGithub, FaArrowRight } from "react-icons/fa";

// Category / type filter chips
const FILTERS = [
  { id: "all", label: "All" },
  { id: "project", label: "Projects" },
  { id: "Web", label: "Web" },
  { id: "AI", label: "AI" },
  { id: "EdTech", label: "EdTech" },
  { id: "section", label: "Pages" },
];

function highlight(text, query) {
  if (!query || query.length < 2) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark key={i} className="search-highlight">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

function fuzzyMatch(item, query) {
  if (!query) return true;
  const q = query.toLowerCase();
  const haystack = [item.title, item.description, ...(item.tags || [])].join(" ").toLowerCase();
  // Simple substring + token matching (no Fuse.js needed for small dataset)
  if (haystack.includes(q)) return true;
  // Token-level: every word in query must appear somewhere
  const tokens = q.split(/\s+/).filter(Boolean);
  return tokens.every((tok) => haystack.includes(tok));
}

function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const navigate = useNavigate();

  // Read ?q= from URL on open
  useEffect(() => {
    if (isOpen) {
      const params = new URLSearchParams(window.location.search);
      const urlQ = params.get("q") || "";
      setQuery(urlQ);
      setDebouncedQuery(urlQ);
      setActiveFilter("all");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  // Debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
      setSelectedIndex(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Sync URL
  useEffect(() => {
    if (!isOpen) return;
    const params = new URLSearchParams(window.location.search);
    if (debouncedQuery) {
      params.set("q", debouncedQuery);
    } else {
      params.delete("q");
    }
    const newUrl = params.toString()
      ? `${window.location.pathname}?${params.toString()}`
      : window.location.pathname;
    window.history.replaceState(null, "", newUrl);
  }, [debouncedQuery, isOpen]);

  // Clean URL when closing
  useEffect(() => {
    if (!isOpen) {
      const params = new URLSearchParams(window.location.search);
      params.delete("q");
      const newUrl = params.toString()
        ? `${window.location.pathname}?${params.toString()}`
        : window.location.pathname;
      window.history.replaceState(null, "", newUrl);
    }
  }, [isOpen]);

  // Filter results
  const results = searchableItems.filter((item) => {
    const matchesQuery = fuzzyMatch(item, debouncedQuery);
    if (!matchesQuery) return false;
    if (activeFilter === "all") return true;
    if (activeFilter === "project") return item.type === "project";
    if (activeFilter === "section") return item.type === "section";
    return item.category === activeFilter;
  });

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e) => {
      if (!isOpen) return;
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "Enter" && results[selectedIndex]) {
        const item = results[selectedIndex];
        const href = item.href;
        if (href) {
          if (href.startsWith("#")) {
            onClose();
            setTimeout(() => {
              document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
            }, 150);
          } else if (href.startsWith("/")) {
            navigate(href);
            onClose();
          } else {
            window.open(href, "_blank", "noopener,noreferrer");
          }
        }
      }
    },
    [isOpen, results, selectedIndex, onClose]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current) {
      const active = listRef.current.querySelector(".search-result-item.selected");
      active?.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  const handleItemClick = (item) => {
    if (!item.href) return;
    if (item.href.startsWith("#")) {
      onClose();
      setTimeout(() => {
        document.querySelector(item.href)?.scrollIntoView({ behavior: "smooth" });
      }, 150);
    } else if (item.href.startsWith("/")) {
      navigate(item.href);
      onClose();
    } else {
      window.open(item.href, "_blank", "noopener,noreferrer");
    }
  };

  const typeBadgeLabel = (item) => {
    if (item.type === "section") return "Page";
    return item.category || "Project";
  };

  return (
    <div
      className="search-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div
        className="search-modal-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header: input row */}
        <div className="search-modal-header">
          <FaSearch className="search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            className="search-modal-input"
            placeholder="Search projects, skills, pages…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search"
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <button
              className="search-clear-btn"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
            >
              <FaTimes />
            </button>
          )}
          <button className="search-close-btn" onClick={onClose} aria-label="Close search">
            <kbd>Esc</kbd>
          </button>
        </div>

        {/* Filter chips */}
        <div className="search-filter-chips" role="group" aria-label="Filter results">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              className={`search-chip ${activeFilter === f.id ? "active" : ""}`}
              onClick={() => {
                setActiveFilter(f.id);
                setSelectedIndex(0);
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="search-results-container" ref={listRef}>
          {debouncedQuery === "" && (
            <div className="search-empty-state search-hint">
              <FaSearch className="search-empty-icon" />
              <p>Type to search projects, skills, or pages</p>
              <div className="search-shortcuts">
                <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
                <span><kbd>Enter</kbd> open</span>
                <span><kbd>Esc</kbd> close</span>
              </div>
            </div>
          )}

          {debouncedQuery !== "" && results.length === 0 && (
            <div className="search-empty-state">
              <FaSearch className="search-empty-icon" />
              <p>
                No results for <strong>"{debouncedQuery}"</strong> — try a different term
              </p>
            </div>
          )}

          {results.length > 0 && (
            <>
              <div className="search-results-count">
                {results.length} result{results.length !== 1 ? "s" : ""}
                {debouncedQuery && <> for <strong>"{debouncedQuery}"</strong></>}
              </div>
              <ul className="search-results-list" role="listbox">
                {results.map((item, idx) => (
                  <li
                    key={item.id}
                    className={`search-result-item ${idx === selectedIndex ? "selected" : ""}`}
                    role="option"
                    aria-selected={idx === selectedIndex}
                    onClick={() => handleItemClick(item)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                  >
                    <div className="result-main">
                      <div className="result-title-row">
                        <span className="result-title">
                          {highlight(item.title, debouncedQuery)}
                        </span>
                        <span className={`result-type-badge result-type-${item.type}`}>
                          {typeBadgeLabel(item)}
                        </span>
                      </div>
                      <p className="result-description">
                        {highlight(
                          item.description.length > 110
                            ? item.description.slice(0, 110) + "…"
                            : item.description,
                          debouncedQuery
                        )}
                      </p>
                      {item.tags && item.tags.length > 0 && (
                        <div className="result-tags">
                          {item.tags.slice(0, 5).map((tag) => (
                            <span key={tag} className="result-tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="result-actions">
                      {item.liveUrl && item.liveUrl !== item.repoUrl && (
                        <a
                          href={item.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="result-action-btn"
                          aria-label={`Open live demo of ${item.title}`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <FaExternalLinkAlt />
                        </a>
                      )}
                      {item.repoUrl && (
                        <a
                          href={item.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="result-action-btn"
                          aria-label={`View repo for ${item.title}`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <FaGithub />
                        </a>
                      )}
                      {item.type === "section" && (
                        <span className="result-action-btn" aria-hidden="true">
                          <FaArrowRight />
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="search-modal-footer">
          <span>
            <kbd>/</kbd> or <kbd>Ctrl K</kbd> to open
          </span>
          <span>Token + substring search</span>
        </div>
      </div>
    </div>
  );
}

export default SearchModal;
