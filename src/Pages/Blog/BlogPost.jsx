import { useState, useEffect, useCallback, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaClock,
  FaTag,
  FaTwitter,
  FaLinkedinIn,
  FaFacebookF,
  FaTelegramPlane,
  FaLink,
  FaCheck,
  FaBookOpen,
  FaExclamationTriangle,
  FaRedo,
  FaArrowRight,
} from "react-icons/fa";
import Navbar from "../../Components/Navbar/Navbar";
import Footer from "../../Components/Footer/Footer";
import SearchModal from "../../Components/SearchModal/SearchModal";
import MarkdownRenderer from "../../Components/MarkdownRenderer/MarkdownRenderer";
import { useDocumentSEO } from "../../hooks/useDocumentSEO";
import {
  SITE_URL,
  formatPostDate,
  resolveCoverSrc,
  resolveCoverImage,
  buildArticleJsonLd,
} from "../../lib/blog";
import "./BlogPost.css";

const API_BASE = import.meta.env.VITE_API_URL || "";

function BlogPost() {
  const { slug } = useParams();
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  const [post, setPost] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  const loadPost = useCallback(async () => {
    setLoading(true);
    setNotFound(false);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/posts/${encodeURIComponent(slug)}`);
      if (res.status === 404) {
        setNotFound(true);
        setPost(null);
        setRelated([]);
        return;
      }
      if (!res.ok) {
        throw new Error(`Unable to load article (HTTP ${res.status})`);
      }
      const data = await res.json();
      setPost(data.post || null);
      setRelated(Array.isArray(data.related) ? data.related : []);
    } catch (err) {
      setError(err.message || "Network error while loading this article.");
      setPost(null);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadPost();
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [loadPost]);

  const jsonLd = useMemo(() => (post ? buildArticleJsonLd(post) : null), [post]);

  useDocumentSEO({
    title: notFound
      ? "Article Not Found | Shelema Dev Blog"
      : post
      ? post.seoTitle || `${post.title} | Shelema Dev Blog`
      : "Loading Article | Shelema Dev Blog",
    description: post
      ? post.seoDescription || post.excerpt || post.title
      : "Technical article on Shelema Ageri's developer blog.",
    path: `/blog/${slug}`,
    robots: notFound
      ? "noindex, follow"
      : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    image: post ? resolveCoverImage(post.coverImage) : undefined,
    imageAlt: post?.title || "Shelema Dev Blog",
    type: post ? "article" : "website",
    publishedTime: post?.publishedAt || post?.createdAt || null,
    modifiedTime: post?.updatedAt || post?.publishedAt || null,
    author: post?.author?.name || "Shelema Ageri",
    jsonLd,
  });

  const shareUrl = `${SITE_URL}/blog/${post?.slug || slug}`;
  const shareTitle = post?.title || "Shelema Dev Blog";

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const coverSrc = resolveCoverSrc(post?.coverImage);
  const dateLabel = formatPostDate(post?.publishedAt || post?.createdAt);
  const updatedLabel =
    post?.updatedAt &&
    post?.publishedAt &&
    new Date(post.updatedAt) - new Date(post.publishedAt) > 24 * 60 * 60 * 1000
      ? formatPostDate(post.updatedAt)
      : "";

  return (
    <div className="post-page">
      <Navbar onSearchOpen={() => setIsSearchModalOpen(true)} />

      <main id="main-content" className="post-main">
        <div className="post-container">
          <div className="post-top-nav">
            <Link to="/blog" className="post-back-btn">
              <FaArrowLeft aria-hidden="true" /> Back to Blog
            </Link>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="post-loading" aria-busy="true">
              <div className="skeleton post-skel-badge" />
              <div className="skeleton post-skel-title" />
              <div className="skeleton post-skel-meta" />
              <div className="skeleton post-skel-cover" />
              <div className="skeleton post-skel-line" />
              <div className="skeleton post-skel-line" />
              <div className="skeleton post-skel-line short" />
            </div>
          )}

          {/* Not Found / Draft State */}
          {!loading && notFound && (
            <div className="post-state-box">
              <FaBookOpen className="post-state-icon" aria-hidden="true" />
              <h1>Article Not Found</h1>
              <p>
                This article does not exist or has not been published yet.
              </p>
              <Link to="/blog" className="post-btn-primary">
                <FaArrowLeft aria-hidden="true" /> Browse Published Articles
              </Link>
            </div>
          )}

          {/* Error State */}
          {!loading && !notFound && error && (
            <div className="post-state-box post-state-error" role="alert">
              <FaExclamationTriangle className="post-state-icon" aria-hidden="true" />
              <h1>Could Not Load Article</h1>
              <p>{error}</p>
              <button type="button" className="post-btn-primary" onClick={loadPost}>
                <FaRedo aria-hidden="true" /> Try Again
              </button>
            </div>
          )}

          {/* Published Article */}
          {!loading && !notFound && !error && post && (
            <>
              <article className="post-article">
                <header className="post-header">
                  <Link
                    to={`/blog?category=${encodeURIComponent(post.category || "General")}`}
                    className="post-category-pill"
                  >
                    {post.category || "General"}
                  </Link>

                  <h1 className="post-title">{post.title}</h1>

                  {post.excerpt && <p className="post-excerpt">{post.excerpt}</p>}

                  <div className="post-meta">
                    <span className="post-author">
                      By <strong>{post.author?.name || "Shelema Ageri"}</strong>
                    </span>
                    {dateLabel && (
                      <span className="post-meta-item">
                        <FaCalendarAlt aria-hidden="true" />
                        <time dateTime={post.publishedAt || post.createdAt}>
                          {dateLabel}
                        </time>
                      </span>
                    )}
                    <span className="post-meta-item">
                      <FaClock aria-hidden="true" />
                      {post.readingTime || 1} min read
                    </span>
                    {updatedLabel && (
                      <span className="post-meta-updated">
                        Updated {updatedLabel}
                      </span>
                    )}
                  </div>
                </header>

                {coverSrc && (
                  <figure className="post-cover">
                    <img src={coverSrc} alt={post.title} decoding="async" />
                  </figure>
                )}

                <div className="post-content">
                  <MarkdownRenderer content={post.content} />
                </div>

                {/* Tags */}
                {Array.isArray(post.tags) && post.tags.length > 0 && (
                  <div className="post-tags" aria-label="Article tags">
                    <FaTag className="post-tags-icon" aria-hidden="true" />
                    {post.tags.map((tag) => (
                      <span key={tag} className="post-tag">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Social Share Bar */}
                <div className="post-share">
                  <span className="post-share-label">Share this article:</span>
                  <div className="post-share-buttons">
                    <a
                      href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                        shareTitle
                      )}&url=${encodeURIComponent(shareUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="post-share-btn"
                      aria-label="Share on X / Twitter"
                    >
                      <FaTwitter /> X
                    </a>
                    <a
                      href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                        shareUrl
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="post-share-btn"
                      aria-label="Share on LinkedIn"
                    >
                      <FaLinkedinIn /> LinkedIn
                    </a>
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                        shareUrl
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="post-share-btn"
                      aria-label="Share on Facebook"
                    >
                      <FaFacebookF /> Facebook
                    </a>
                    <a
                      href={`https://t.me/share/url?url=${encodeURIComponent(
                        shareUrl
                      )}&text=${encodeURIComponent(shareTitle)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="post-share-btn"
                      aria-label="Share on Telegram"
                    >
                      <FaTelegramPlane /> Telegram
                    </a>
                    <button
                      type="button"
                      className={`post-share-btn ${copiedLink ? "copied" : ""}`}
                      onClick={handleCopyLink}
                      aria-label="Copy article link"
                    >
                      {copiedLink ? (
                        <>
                          <FaCheck /> Copied
                        </>
                      ) : (
                        <>
                          <FaLink /> Copy Link
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>

              {/* Related Articles */}
              {related.length > 0 && (
                <section className="post-related" aria-labelledby="related-heading">
                  <h2 id="related-heading" className="post-related-heading">
                    Related Articles
                  </h2>
                  <div className="post-related-grid">
                    {related.map((item) => {
                      const relCover = resolveCoverSrc(item.coverImage);
                      const relDate = formatPostDate(item.publishedAt || item.createdAt);
                      return (
                        <article key={item._id || item.slug} className="post-related-card">
                          <Link
                            to={`/blog/${item.slug}`}
                            className="post-related-cover"
                            tabIndex={-1}
                            aria-hidden="true"
                          >
                            {relCover ? (
                              <img
                                src={relCover}
                                alt={item.title}
                                loading="lazy"
                                decoding="async"
                              />
                            ) : (
                              <div className="post-related-fallback">
                                <FaBookOpen aria-hidden="true" />
                              </div>
                            )}
                          </Link>
                          <div className="post-related-body">
                            <span className="post-related-cat">
                              {item.category || "General"}
                            </span>
                            <h3>
                              <Link to={`/blog/${item.slug}`}>{item.title}</Link>
                            </h3>
                            <div className="post-related-footer">
                              <span>
                                {relDate} · {item.readingTime || 1} min read
                              </span>
                              <Link
                                to={`/blog/${item.slug}`}
                                className="post-related-link"
                              >
                                Read <FaArrowRight aria-hidden="true" />
                              </Link>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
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

export default BlogPost;
