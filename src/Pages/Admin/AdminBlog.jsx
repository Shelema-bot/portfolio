import { useState, useEffect, useCallback, useMemo } from "react";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaTimes,
  FaSearch,
  FaEye,
  FaExternalLinkAlt,
  FaUpload,
  FaCheckCircle,
  FaRegFileAlt,
  FaTags,
  FaFolder,
  FaGlobe,
} from "react-icons/fa";
import { adminFetch } from "../../hooks/useAdminApi";
import MarkdownRenderer from "../../Components/MarkdownRenderer/MarkdownRenderer";
import {
  toSlug,
  estimateReadingTime,
  formatPostDate,
  resolveCoverSrc,
  SITE_URL,
} from "../../lib/blog";
import "./Admin.css";
import "./AdminBlog.css";

const API_URL = import.meta.env.VITE_API_URL || "";

const EMPTY_FORM = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImage: "",
  category: "General",
  tags: [],
  status: "draft",
  seoTitle: "",
  seoDescription: "",
};

const DEFAULT_CATEGORIES = [
  "Career & Story",
  "Full-Stack",
  "AI & Automation",
  "Backend",
  "Frontend",
  "General",
];

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function AdminBlog() {
  const [activeView, setActiveView] = useState("articles"); // 'articles' | 'taxonomy'
  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState({ categories: [], tags: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Editor modal
  const [showEditor, setShowEditor] = useState(false);
  const [editorTab, setEditorTab] = useState("write"); // 'write' | 'preview' | 'seo'
  const [editingPost, setEditingPost] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Standalone preview modal
  const [previewPost, setPreviewPost] = useState(null);

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Category rename
  const [renamingCat, setRenamingCat] = useState(null);
  const [renameValue, setRenameValue] = useState("");

  const showToast = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(""), 3500);
  };

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (categoryFilter !== "all") params.set("category", categoryFilter);
    if (search.trim()) params.set("search", search.trim());

    const qs = params.toString();
    const [postsRes, metaRes] = await Promise.all([
      adminFetch(`/admin/posts${qs ? `?${qs}` : ""}`),
      adminFetch("/admin/blog/meta"),
    ]);

    if (postsRes.ok) {
      setPosts(Array.isArray(postsRes.data?.posts) ? postsRes.data.posts : []);
    } else {
      setError(postsRes.data?.error || "Failed to load blog articles.");
    }

    if (metaRes.ok) {
      setMeta({
        categories: Array.isArray(metaRes.data?.categories) ? metaRes.data.categories : [],
        tags: Array.isArray(metaRes.data?.tags) ? metaRes.data.tags : [],
      });
    }

    setLoading(false);
  }, [statusFilter, categoryFilter, search]);

  useEffect(() => {
    const t = setTimeout(() => {
      loadPosts();
    }, 180);
    return () => clearTimeout(t);
  }, [loadPosts]);

  const allCategoryNames = useMemo(() => {
    const set = new Set(DEFAULT_CATEGORIES);
    meta.categories.forEach((c) => {
      if (c?.name) set.add(c.name);
    });
    return Array.from(set).sort();
  }, [meta.categories]);

  const counts = useMemo(() => {
    let published = 0;
    let draft = 0;
    posts.forEach((p) => {
      if (p.status === "published") published += 1;
      else draft += 1;
    });
    return { total: posts.length, published, draft };
  }, [posts]);

  const openNew = () => {
    setEditingPost(null);
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setTagInput("");
    setUploadError("");
    setFormError("");
    setEditorTab("write");
    setShowEditor(true);
  };

  const openEdit = (post) => {
    setEditingPost(post);
    setForm({
      title: post.title || "",
      slug: post.slug || "",
      excerpt: post.excerpt || "",
      content: post.content || "",
      coverImage: post.coverImage || "",
      category: post.category || "General",
      tags: Array.isArray(post.tags) ? post.tags : [],
      status: post.status === "published" ? "published" : "draft",
      seoTitle: post.seoTitle || "",
      seoDescription: post.seoDescription || "",
    });
    setSlugTouched(true);
    setTagInput("");
    setUploadError("");
    setFormError("");
    setEditorTab("write");
    setShowEditor(true);
  };

  const closeEditor = () => {
    if (saving) return;
    setShowEditor(false);
    setEditingPost(null);
  };

  const handleTitleChange = (e) => {
    const title = e.target.value;
    setForm((f) => ({
      ...f,
      title,
      slug: slugTouched ? f.slug : toSlug(title),
    }));
  };

  const addTag = (raw) => {
    const tag = String(raw || "").trim().replace(/,+$/, "");
    if (!tag) return;
    if (form.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return;
    if (form.tags.length >= 12) return;
    setForm((f) => ({ ...f, tags: [...f.tags, tag] }));
  };

  const handleTagKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(tagInput);
      setTagInput("");
    }
  };

  const removeTag = (tag) => {
    setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setUploadError("Please select a JPEG, PNG, WebP, or GIF image.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setUploadError("Image file must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }

    setUploadingImage(true);
    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await fetch(`${API_URL}/api/admin/upload`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        setForm((f) => ({ ...f, coverImage: data.url }));
        showToast("Cover image uploaded.");
      } else {
        setUploadError(data.error || "Image upload failed. You can also paste an image URL.");
      }
    } catch {
      setUploadError("Upload request failed. Check your connection or paste an image URL.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSave = async (targetStatus) => {
    setFormError("");
    const title = form.title.trim();
    const content = form.content.trim();
    if (!title) {
      setFormError("Please enter an article title.");
      setEditorTab("write");
      return;
    }
    if (!content) {
      setFormError("Please write some article content before saving.");
      setEditorTab("write");
      return;
    }

    const payload = {
      title,
      slug: toSlug(form.slug || title),
      excerpt: form.excerpt.trim(),
      content: form.content,
      coverImage: form.coverImage.trim(),
      category: form.category.trim() || "General",
      tags: form.tags,
      status: targetStatus || form.status,
      seoTitle: form.seoTitle.trim(),
      seoDescription: form.seoDescription.trim(),
    };

    setSaving(true);
    const method = editingPost ? "PUT" : "POST";
    const endpoint = editingPost ? `/admin/posts/${editingPost._id}` : "/admin/posts";
    const { ok, data } = await adminFetch(endpoint, {
      method,
      body: JSON.stringify(payload),
    });
    setSaving(false);

    if (ok) {
      setShowEditor(false);
      setEditingPost(null);
      showToast(
        payload.status === "published"
          ? "Article saved and published!"
          : "Article saved as draft."
      );
      loadPosts();
    } else {
      setFormError(data?.error || "Failed to save article. Please check your fields.");
    }
  };

  const handleToggleStatus = async (post) => {
    const nextStatus = post.status === "published" ? "draft" : "published";
    const { ok, data } = await adminFetch(`/admin/posts/${post._id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: nextStatus }),
    });
    if (ok) {
      showToast(
        nextStatus === "published"
          ? `"${post.title}" is now published.`
          : `"${post.title}" moved back to drafts.`
      );
      loadPosts();
    } else {
      setError(data?.error || "Could not update article status.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const { ok, data } = await adminFetch(`/admin/posts/${deleteTarget._id}`, {
      method: "DELETE",
    });
    setDeleting(false);
    if (ok) {
      setDeleteTarget(null);
      showToast("Article deleted.");
      loadPosts();
    } else {
      setError(data?.error || "Failed to delete article.");
    }
  };

  const handleRenameCategory = async (from) => {
    const to = renameValue.trim();
    if (!to || to === from) {
      setRenamingCat(null);
      return;
    }
    const { ok, data } = await adminFetch("/admin/blog/categories/rename", {
      method: "POST",
      body: JSON.stringify({ from, to }),
    });
    if (ok) {
      setRenamingCat(null);
      setRenameValue("");
      showToast(`Renamed "${from}" to "${to}".`);
      loadPosts();
    } else {
      setError(data?.error || "Failed to rename category.");
    }
  };

  const handleRemoveTagGlobally = async (tag) => {
    if (!window.confirm(`Remove tag "${tag}" from all articles?`)) return;
    const { ok, data } = await adminFetch(`/admin/blog/tags/${encodeURIComponent(tag)}`, {
      method: "DELETE",
    });
    if (ok) {
      showToast(`Removed tag "${tag}".`);
      loadPosts();
    } else {
      setError(data?.error || "Failed to remove tag.");
    }
  };

  const liveReadTime = estimateReadingTime(form.content);

  return (
    <div className="admin-blog">
      <div className="admin-section-header admin-blog-header">
        <div>
          <h1 className="admin-section-title">Blog Management</h1>
          <p className="admin-blog-subtitle">
            Create, edit, preview, and publish articles for your public blog.
          </p>
        </div>
        <button className="admin-btn-primary" onClick={openNew}>
          <FaPlus /> New Article
        </button>
      </div>

      {feedback && <div className="admin-success">{feedback}</div>}
      {error && <div className="admin-error">{error}</div>}

      {/* Top View Tabs */}
      <div className="admin-tabs">
        <button
          type="button"
          className={`admin-tab ${activeView === "articles" ? "active" : ""}`}
          onClick={() => setActiveView("articles")}
        >
          Articles ({counts.total})
        </button>
        <button
          type="button"
          className={`admin-tab ${activeView === "taxonomy" ? "active" : ""}`}
          onClick={() => setActiveView("taxonomy")}
        >
          Categories &amp; Tags
        </button>
      </div>

      {activeView === "articles" ? (
        <>
          {/* Filter Bar */}
          <div className="admin-blog-toolbar">
            <div className="admin-blog-search">
              <FaSearch className="admin-blog-search-icon" aria-hidden="true" />
              <input
                type="search"
                className="admin-input"
                placeholder="Search title, slug, category, tag..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="admin-select admin-blog-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Drafts</option>
            </select>

            <select
              className="admin-select admin-blog-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>
              {allCategoryNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <p style={{ color: "#94a3b8", padding: "24px 0" }}>Loading articles...</p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Cover</th>
                    <th>Article</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Read Time</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {posts.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", color: "#94a3b8", padding: 32 }}>
                        No articles found. Click <strong>New Article</strong> to write your first post.
                      </td>
                    </tr>
                  ) : (
                    posts.map((post) => {
                      const cover = resolveCoverSrc(post.coverImage);
                      return (
                        <tr key={post._id}>
                          <td>
                            {cover ? (
                              <img
                                src={cover}
                                alt={post.title}
                                width={56}
                                height={36}
                                className="admin-blog-thumb"
                              />
                            ) : (
                              <div className="admin-blog-thumb-empty" />
                            )}
                          </td>
                          <td>
                            <div className="admin-blog-row-title">{post.title}</div>
                            <div className="admin-blog-row-slug">/blog/{post.slug}</div>
                          </td>
                          <td>
                            <span className="admin-tag">{post.category || "General"}</span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className={`admin-blog-status-btn ${
                                post.status === "published" ? "published" : "draft"
                              }`}
                              onClick={() => handleToggleStatus(post)}
                              title={
                                post.status === "published"
                                  ? "Click to unpublish (move to draft)"
                                  : "Click to publish article"
                              }
                            >
                              {post.status === "published" ? (
                                <>
                                  <FaCheckCircle /> Published
                                </>
                              ) : (
                                <>
                                  <FaRegFileAlt /> Draft
                                </>
                              )}
                            </button>
                          </td>
                          <td>{post.readingTime || 1} min</td>
                          <td>
                            {formatPostDate(post.publishedAt || post.updatedAt || post.createdAt)}
                          </td>
                          <td>
                            <div className="admin-flex">
                              <button
                                type="button"
                                className="admin-btn-ghost admin-btn-sm"
                                title="Preview article"
                                onClick={() => setPreviewPost(post)}
                              >
                                <FaEye />
                              </button>
                              {post.status === "published" && (
                                <a
                                  href={`/blog/${post.slug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="admin-btn-ghost admin-btn-sm"
                                  title="Open live article"
                                  style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}
                                >
                                  <FaExternalLinkAlt />
                                </a>
                              )}
                              <button
                                type="button"
                                className="admin-btn-ghost admin-btn-sm"
                                title="Edit article"
                                onClick={() => openEdit(post)}
                              >
                                <FaEdit />
                              </button>
                              <button
                                type="button"
                                className="admin-btn-danger admin-btn-sm"
                                title="Delete article"
                                onClick={() => setDeleteTarget(post)}
                              >
                                <FaTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        /* Categories & Tags Management View */
        <div className="admin-blog-taxonomy-grid">
          <div className="admin-stat-card">
            <h2 className="admin-blog-card-heading">
              <FaFolder /> Categories ({meta.categories.length})
            </h2>
            <p className="admin-blog-card-desc">
              Rename a category to update every article using it.
            </p>
            {meta.categories.length === 0 ? (
              <p style={{ color: "#94a3b8", fontSize: 14 }}>No categories used yet.</p>
            ) : (
              <ul className="admin-blog-tax-list">
                {meta.categories.map((cat) => (
                  <li key={cat.name} className="admin-blog-tax-item">
                    {renamingCat === cat.name ? (
                      <div className="admin-flex" style={{ flex: 1 }}>
                        <input
                          className="admin-input"
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleRenameCategory(cat.name);
                            if (e.key === "Escape") setRenamingCat(null);
                          }}
                          autoFocus
                        />
                        <button
                          type="button"
                          className="admin-btn-primary admin-btn-sm"
                          onClick={() => handleRenameCategory(cat.name)}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className="admin-btn-ghost admin-btn-sm"
                          onClick={() => setRenamingCat(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <span>
                          <strong>{cat.name}</strong>{" "}
                          <span className="admin-blog-count">({cat.count})</span>
                        </span>
                        <button
                          type="button"
                          className="admin-btn-ghost admin-btn-sm"
                          onClick={() => {
                            setRenamingCat(cat.name);
                            setRenameValue(cat.name);
                          }}
                        >
                          <FaEdit /> Rename
                        </button>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="admin-stat-card">
            <h2 className="admin-blog-card-heading">
              <FaTags /> Tags ({meta.tags.length})
            </h2>
            <p className="admin-blog-card-desc">
              Click × to remove a tag from all articles. Add new tags directly while editing any article.
            </p>
            {meta.tags.length === 0 ? (
              <p style={{ color: "#94a3b8", fontSize: 14 }}>No tags used yet.</p>
            ) : (
              <div className="admin-blog-tag-cloud">
                {meta.tags.map((t) => (
                  <span key={t.name} className="admin-tag">
                    #{t.name} <span style={{ opacity: 0.65 }}>({t.count})</span>
                    <button
                      type="button"
                      title={`Remove #${t.name} from all articles`}
                      onClick={() => handleRemoveTagGlobally(t.name)}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Article Editor Modal */}
      {showEditor && (
        <div
          className="admin-modal-overlay"
          onClick={(e) => e.target === e.currentTarget && closeEditor()}
        >
          <div className="admin-modal admin-blog-editor-modal">
            <div className="admin-modal-header">
              <div>
                <h2 className="admin-modal-title">
                  {editingPost ? "Edit Article" : "New Blog Article"}
                </h2>
                <span className="admin-blog-editor-meta">
                  Est. {liveReadTime} min read · Status:{" "}
                  <strong style={{ color: form.status === "published" ? "#10b981" : "#f59e0b" }}>
                    {form.status}
                  </strong>
                </span>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={closeEditor}
                aria-label="Close editor"
              >
                <FaTimes />
              </button>
            </div>

            {formError && <div className="admin-error">{formError}</div>}

            <div className="admin-tabs" style={{ marginBottom: 18 }}>
              <button
                type="button"
                className={`admin-tab ${editorTab === "write" ? "active" : ""}`}
                onClick={() => setEditorTab("write")}
              >
                Write
              </button>
              <button
                type="button"
                className={`admin-tab ${editorTab === "preview" ? "active" : ""}`}
                onClick={() => setEditorTab("preview")}
              >
                <FaEye style={{ marginRight: 6 }} /> Preview
              </button>
              <button
                type="button"
                className={`admin-tab ${editorTab === "seo" ? "active" : ""}`}
                onClick={() => setEditorTab("seo")}
              >
                <FaGlobe style={{ marginRight: 6 }} /> SEO
              </button>
            </div>

            {editorTab === "write" && (
              <div className="admin-form">
                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="blog-title">
                    Title *
                  </label>
                  <input
                    id="blog-title"
                    className="admin-input"
                    value={form.title}
                    onChange={handleTitleChange}
                    placeholder="e.g. Building Scalable APIs with Node.js & Express"
                    maxLength={180}
                  />
                </div>

                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="blog-slug">
                      URL Slug
                    </label>
                    <input
                      id="blog-slug"
                      className="admin-input"
                      value={form.slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setForm((f) => ({ ...f, slug: toSlug(e.target.value) }));
                      }}
                      placeholder="auto-generated-from-title"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="blog-category">
                      Category
                    </label>
                    <input
                      id="blog-category"
                      list="blog-category-options"
                      className="admin-input"
                      value={form.category}
                      onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                      placeholder="Select or type a category"
                    />
                    <datalist id="blog-category-options">
                      {allCategoryNames.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="blog-excerpt">
                    Short Description / Excerpt
                  </label>
                  <textarea
                    id="blog-excerpt"
                    className="admin-textarea"
                    style={{ minHeight: 72 }}
                    value={form.excerpt}
                    onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
                    placeholder="A brief summary shown on blog listing cards..."
                    maxLength={400}
                  />
                  <span className="admin-blog-hint">{form.excerpt.length}/400 characters</span>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="blog-content">
                    Article Content (Markdown Supported) *
                  </label>
                  <textarea
                    id="blog-content"
                    className="admin-textarea admin-blog-md-input"
                    value={form.content}
                    onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                    placeholder={"## Introduction\n\nWrite your article in **Markdown**...\n\n```js\nconsole.log('Hello world');\n```"}
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Cover Image</label>
                  <div className="admin-blog-cover-controls">
                    <input
                      className="admin-input"
                      value={form.coverImage}
                      onChange={(e) => setForm((f) => ({ ...f, coverImage: e.target.value }))}
                      placeholder="https://... or /projects/image.webp"
                    />
                    <label className="admin-btn-ghost admin-blog-upload-btn">
                      <FaUpload /> {uploadingImage ? "Uploading..." : "Upload Image"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleImageUpload}
                        disabled={uploadingImage}
                        hidden
                      />
                    </label>
                    {form.coverImage && (
                      <button
                        type="button"
                        className="admin-btn-ghost admin-btn-sm"
                        onClick={() => setForm((f) => ({ ...f, coverImage: "" }))}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  {uploadError && <span className="admin-blog-error-text">{uploadError}</span>}
                  {form.coverImage && (
                    <img
                      className="admin-image-preview"
                      src={resolveCoverSrc(form.coverImage)}
                      alt="Cover preview"
                    />
                  )}
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Tags</label>
                  <div className="tag-input-container">
                    {form.tags.map((tag) => (
                      <span key={tag} className="admin-tag">
                        #{tag}
                        <button type="button" onClick={() => removeTag(tag)}>
                          ×
                        </button>
                      </span>
                    ))}
                    <input
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={handleTagKeyDown}
                      onBlur={() => {
                        if (tagInput.trim()) {
                          addTag(tagInput);
                          setTagInput("");
                        }
                      }}
                      placeholder="Type a tag and press Enter"
                    />
                  </div>
                </div>
              </div>
            )}

            {editorTab === "preview" && (
              <div className="admin-blog-preview-pane">
                {form.coverImage && (
                  <img
                    src={resolveCoverSrc(form.coverImage)}
                    alt={form.title || "Preview cover"}
                    className="admin-blog-preview-cover"
                  />
                )}
                <span className="admin-tag" style={{ marginBottom: 12 }}>
                  {form.category || "General"}
                </span>
                <h1 className="admin-blog-preview-title">
                  {form.title || "Untitled Article"}
                </h1>
                {form.excerpt && <p className="admin-blog-preview-excerpt">{form.excerpt}</p>}
                <MarkdownRenderer content={form.content || "*Start writing in the Write tab to preview your article.*"} />
              </div>
            )}

            {editorTab === "seo" && (
              <div className="admin-form">
                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="blog-seo-title">
                    SEO Title
                  </label>
                  <input
                    id="blog-seo-title"
                    className="admin-input"
                    value={form.seoTitle}
                    onChange={(e) => setForm((f) => ({ ...f, seoTitle: e.target.value }))}
                    placeholder={form.title || "Custom title for search engines"}
                    maxLength={120}
                  />
                  <span className="admin-blog-hint">
                    {(form.seoTitle || form.title).length}/60 recommended characters
                  </span>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="blog-seo-desc">
                    SEO Meta Description
                  </label>
                  <textarea
                    id="blog-seo-desc"
                    className="admin-textarea"
                    style={{ minHeight: 90 }}
                    value={form.seoDescription}
                    onChange={(e) => setForm((f) => ({ ...f, seoDescription: e.target.value }))}
                    placeholder={form.excerpt || "Concise summary shown in Google search results"}
                    maxLength={300}
                  />
                  <span className="admin-blog-hint">
                    {(form.seoDescription || form.excerpt).length}/160 recommended characters
                  </span>
                </div>

                <div className="admin-blog-serp">
                  <div className="admin-blog-serp-label">Google Search Preview</div>
                  <div className="admin-blog-serp-url">
                    {SITE_URL}/blog/{toSlug(form.slug || form.title) || "your-article-slug"}
                  </div>
                  <div className="admin-blog-serp-title">
                    {form.seoTitle || (form.title ? `${form.title} | Shelema Dev Blog` : "Article Title | Shelema Dev Blog")}
                  </div>
                  <div className="admin-blog-serp-desc">
                    {form.seoDescription || form.excerpt || "Add a meta description or excerpt so readers know what this article covers."}
                  </div>
                </div>
              </div>
            )}

            <div className="admin-blog-editor-footer">
              <button
                type="button"
                className="admin-btn-ghost"
                onClick={closeEditor}
                disabled={saving}
              >
                Cancel
              </button>
              <div className="admin-flex">
                <button
                  type="button"
                  className="admin-btn-ghost"
                  onClick={() => handleSave("draft")}
                  disabled={saving}
                >
                  <FaRegFileAlt /> {saving ? "Saving..." : "Save as Draft"}
                </button>
                <button
                  type="button"
                  className="admin-btn-primary"
                  onClick={() => handleSave("published")}
                  disabled={saving}
                >
                  <FaCheckCircle />{" "}
                  {saving
                    ? "Saving..."
                    : editingPost?.status === "published"
                    ? "Update & Publish"
                    : "Publish"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Preview Modal */}
      {previewPost && (
        <div
          className="admin-modal-overlay"
          onClick={(e) => e.target === e.currentTarget && setPreviewPost(null)}
        >
          <div className="admin-modal admin-blog-editor-modal">
            <div className="admin-modal-header">
              <div>
                <h2 className="admin-modal-title">Article Preview</h2>
                <span className="admin-blog-editor-meta">
                  Status: {previewPost.status} · {previewPost.readingTime || 1} min read
                </span>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setPreviewPost(null)}
                aria-label="Close preview"
              >
                <FaTimes />
              </button>
            </div>
            <div className="admin-blog-preview-pane">
              {previewPost.coverImage && (
                <img
                  src={resolveCoverSrc(previewPost.coverImage)}
                  alt={previewPost.title}
                  className="admin-blog-preview-cover"
                />
              )}
              <span className="admin-tag" style={{ marginBottom: 12 }}>
                {previewPost.category || "General"}
              </span>
              <h1 className="admin-blog-preview-title">{previewPost.title}</h1>
              {previewPost.excerpt && (
                <p className="admin-blog-preview-excerpt">{previewPost.excerpt}</p>
              )}
              <MarkdownRenderer content={previewPost.content || ""} />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="admin-modal-overlay"
          onClick={(e) => e.target === e.currentTarget && !deleting && setDeleteTarget(null)}
        >
          <div className="admin-modal" style={{ maxWidth: 440 }}>
            <div className="admin-modal-header">
              <h2 className="admin-modal-title">Delete Article</h2>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                <FaTimes />
              </button>
            </div>
            <p style={{ color: "#cbd5e1", lineHeight: 1.6, marginBottom: 24 }}>
              Are you sure you want to permanently delete{" "}
              <strong>&ldquo;{deleteTarget.title}&rdquo;</strong>? This action cannot be undone.
            </p>
            <div className="admin-flex" style={{ justifyContent: "flex-end" }}>
              <button
                type="button"
                className="admin-btn-ghost"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn-danger"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Article"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
