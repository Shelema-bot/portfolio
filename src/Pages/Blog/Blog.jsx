import { useState, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  FaSearch,
  FaCalendarAlt,
  FaClock,
  FaArrowRight,
  FaTimes,
  FaBookOpen,
  FaExclamationTriangle,
  FaRedo,
} from "react-icons/fa";
import Navbar from "../../Components/Navbar/Navbar";
import Footer from "../../Components/Footer/Footer";
import SearchModal from "../../Components/SearchModal/SearchModal";
import { SkeletonCard } from "../../Components/Skeleton";
import { useDocumentSEO } from "../../hooks/useDocumentSEO";
import { formatPostDate, resolveCoverSrc, SITE_URL } from "../../lib/blog";
import "./Blog.css";

const API_BASE = import.meta.env.VITE_API_URL || "";

function Blog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  const initialCategory = searchParams.get("category") || "All";
  const initialQuery = searchParams.get("q") || "";

  const [searchInput, setSearchInput] = useState(initialQuery);
  const [debouncedSearch, setDebouncedSearch] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState(initialCategory);

  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useDocumentSEO({
    title: "Blog | Shelema Ageri — Software Development & MERN Articles",
    description:
      "Read technical articles, tutorials, and engineering notes by Shelema Ageri (Shelema Dev) on Full-Stack MERN development, React, Node.js, MongoDB, and automation.",
    path: "/blog",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Blog",
      "@id": `${SITE_URL}/blog#blog`,
      url: `${SITE_URL}/blog`,
      name: "Shelema Dev Blog",
      description:
        "Technical articles and project notes by Shelema Ageri (Shelema Dev).",
      publisher: {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: "Shelema Ageri",
      },
    },
  });

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Keep URL query params synced for shareable filters
  useEffect(() => {
    const next = new URLSearchParams();
    if (activeCategory && activeCategory !== "All") next.set("category", activeCategory);
    if (debouncedSearch) next.set("q", debouncedSearch);
    setSearchParams(next, { replace: true });
  }, [activeCategory, debouncedSearch, setSearchParams]);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "9");
      if (activeCategory && activeCategory !== "All") {
        params.set("category", activeCategory);
      }
      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }

      const res = await fetch(`${API_BASE}/api/posts?${params.toString()}`);
      if (!res.ok) {
        throw new Error(`Unable to load articles (HTTP ${res.status})`);
      }
      const data = await res.json();
      setPosts(Array.isArray(data.posts) ? data.posts : []);
      setCategories(Array.isArray(data.categories) ? data.categories : []);
      setTotal(typeof data.total === "number" ? data.total : 0);
      setTotalPages(typeof data.totalPages === "number" ? data.totalPages : 1);
    } catch (err) {
      setError(err.message || "Could not connect to the blog service.");
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [activeCategory, debouncedSearch, page]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleCategoryClick = (cat) => {
    setActiveCategory(cat);
    setPage(1);
  };

  const clearFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setActiveCategory("All");
    setPage(1);
  };

  const hasActiveFilters = activeCategory !== "All" || debouncedSearch.length > 0;

  return (
    <div className="blog-page">
      <Navbar onSearchOpen={() => setIsSearchModalOpen(true)} />

      <main id="main-content" className="blog-main">
        <div className="blog-container">
          {/* Header */}
          <header className="blog-hero">
            <span className="blog-hero-badge">
              <FaBookOpen aria-hidden="true" /> Writing &amp; Engineering Notes
            </span>
            <h1 className="blog-hero-title">
              The <span className="blog-hero-accent">Blog</span>
            </h1>
            <p className="blog-hero-subtitle">
              Tutorials, architectural lessons, and stories from building full-stack
              MERN applications, payment integrations, and automated bots.
            </p>
          </header>

          {/* Controls: Search + Category filter chips */}
          <section className="blog-controls" aria-label="Search and filter articles">
            <div className="blog-search-box">
              <FaSearch className="blog-search-icon" aria-hidden="true" />
              <input
                type="search"
                className="blog-search-input"
                placeholder="Search articles by title, topic, or tag..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                aria-label="Search blog articles"
              />
              {searchInput && (
                <button
                  type="button"
                  className="blog-search-clear"
                  onClick={() => setSearchInput("")}
                  aria-label="Clear search"
                >
                  <FaTimes />
                </button>
              )}
            </div>

            <div className="blog-categories" role="tablist" aria-label="Filter by category">
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === "All"}
                className={`blog-cat-chip ${activeCategory === "All" ? "active" : ""}`}
                onClick={() => handleCategoryClick("All")}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory.toLowerCase() === cat.name.toLowerCase()}
                  className={`blog-cat-chip ${
                    activeCategory.toLowerCase() === cat.name.toLowerCase() ? "active" : ""
                  }`}
                  onClick={() => handleCategoryClick(cat.name)}
                >
                  {cat.name}
                  <span className="blog-cat-count">{cat.count}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Loading State */}
          {loading && (
            <div className="blog-grid" aria-busy="true" aria-label="Loading articles">
              {Array.from({ length: 6 }).map((_, idx) => (
                <SkeletonCard key={idx} />
              ))}
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="blog-state-box blog-state-error" role="alert">
              <FaExclamationTriangle className="blog-state-icon" aria-hidden="true" />
              <h2>Unable to load articles</h2>
              <p>{error}</p>
              <button type="button" className="blog-btn-primary" onClick={fetchPosts}>
                <FaRedo /> Try Again
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && posts.length === 0 && (
            <div className="blog-state-box">
              <FaBookOpen className="blog-state-icon" aria-hidden="true" />
              <h2>
                {hasActiveFilters ? "No matching articles found" : "No published articles yet"}
              </h2>
              <p>
                {hasActiveFilters
                  ? "Try adjusting your search keywords or selecting another category."
                  : "Fresh tutorials and engineering notes are currently in the works. Check back soon!"}
              </p>
              {hasActiveFilters && (
                <button type="button" className="blog-btn-secondary" onClick={clearFilters}>
                  Clear Filters
                </button>
              )}
            </div>
          )}

          {/* Articles Grid */}
          {!loading && !error && posts.length > 0 && (
            <>
              <div className="blog-results-meta">
                <span>
                  Showing {posts.length} of {total} {total === 1 ? "article" : "articles"}
                  {activeCategory !== "All" ? ` in ${activeCategory}` : ""}
                  {debouncedSearch ? ` matching "${debouncedSearch}"` : ""}
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="blog-reset-link"
                    onClick={clearFilters}
                  >
                    Reset filters
                  </button>
                )}
              </div>

              <div className="blog-grid">
                {posts.map((post) => {
                  const coverSrc = resolveCoverSrc(post.coverImage);
                  const dateLabel = formatPostDate(post.publishedAt || post.createdAt);

                  return (
                    <article key={post._id || post.slug} className="blog-card">
                      <Link
                        to={`/blog/${post.slug}`}
                        className="blog-card-cover-link"
                        tabIndex={-1}
                        aria-hidden="true"
                      >
                        <div className="blog-card-cover">
                          {coverSrc ? (
                            <img
                              src={coverSrc}
                              alt={post.title}
                              loading="lazy"
                              decoding="async"
                            />
                          ) : (
                            <div className="blog-card-cover-fallback">
                              <FaBookOpen aria-hidden="true" />
                            </div>
                          )}
                          <span className="blog-card-category">{post.category || "General"}</span>
                        </div>
                      </Link>

                      <div className="blog-card-body">
                        <div className="blog-card-meta">
                          {dateLabel && (
                            <span className="blog-meta-item">
                              <FaCalendarAlt aria-hidden="true" />
                              <time dateTime={post.publishedAt || post.createdAt}>
                                {dateLabel}
                              </time>
                            </span>
                          )}
                          <span className="blog-meta-item">
                            <FaClock aria-hidden="true" />
                            {post.readingTime || 1} min read
                          </span>
                        </div>

                        <h2 className="blog-card-title">
                          <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                        </h2>

                        <p className="blog-card-excerpt">
                          {post.excerpt || "Read the full article to learn more."}
                        </p>

                        <div className="blog-card-footer">
                          <Link to={`/blog/${post.slug}`} className="blog-read-more">
                            Read More <FaArrowRight aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <nav className="blog-pagination" aria-label="Blog pagination">
                  <button
                    type="button"
                    className="blog-page-btn"
                    disabled={page <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    Previous
                  </button>
                  <span className="blog-page-indicator">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    className="blog-page-btn"
                    disabled={page >= totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />

      <SearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
      />
    </div>
  );
}

export default Blog;
