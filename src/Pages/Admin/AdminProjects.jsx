import { useState, useEffect } from 'react';
import { FaPlus, FaTimes, FaEdit, FaTrash } from 'react-icons/fa';
import { adminFetch } from '../../hooks/useAdminApi';
import './Admin.css';

const API_URL = import.meta.env.VITE_API_URL || '';

const EMPTY_FORM = {
  title: '',
  slug: '',
  description: '',
  techStack: [],
  imageUrl: '',
  liveUrl: '',
  githubUrl: '',
  category: 'Web',
  featured: false,
  order: 0,
  tagline: '',
  highlights: [],
  features: [],
  videoUrl: '',
  status: 'live',
  telegramUrl: '',
};

function toSlug(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export default function AdminProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [highlightInput, setHighlightInput] = useState('');

  async function loadProjects() {
    setLoading(true);
    setError('');
    const { ok, data } = await adminFetch('/admin/projects');
    if (ok) {
      setProjects(data.projects || data || []);
    } else {
      setError('Failed to load projects.');
    }
    setLoading(false);
  }

  useEffect(() => { loadProjects(); }, []);

  function openAdd() {
    setEditingProject(null);
    setForm(EMPTY_FORM);
    setTagInput('');
    setHighlightInput('');
    setShowModal(true);
  }

  function openEdit(project) {
    setEditingProject(project);
    setForm({
      title: project.title || '',
      slug: project.slug || '',
      description: project.description || '',
      techStack: project.techStack || [],
      imageUrl: project.imageUrl || '',
      liveUrl: project.liveUrl || '',
      githubUrl: project.githubUrl || '',
      category: project.category || 'Web',
      featured: project.featured || false,
      order: project.order || 0,
      tagline: project.tagline || '',
      highlights: project.highlights || [],
      features: project.features || [],
      videoUrl: project.videoUrl || '',
      status: project.status || 'live',
      telegramUrl: project.telegramUrl || '',
    });
    setTagInput('');
    setHighlightInput('');
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditingProject(null);
  }

  function handleTitleChange(e) {
    const title = e.target.value;
    setForm(f => ({ ...f, title, slug: toSlug(title) }));
  }

  function handleTagKeyDown(e) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const tag = tagInput.trim().replace(/,$/, '');
      if (tag && !form.techStack.includes(tag)) {
        setForm(f => ({ ...f, techStack: [...f.techStack, tag] }));
      }
      setTagInput('');
    }
  }

  function removeTag(tag) {
    setForm(f => ({ ...f, techStack: f.techStack.filter(t => t !== tag) }));
  }

  async function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingImage(true);
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await fetch(`${API_URL}/api/admin/upload`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        setForm(f => ({ ...f, imageUrl: data.url }));
      }
    } catch {
      // silent — user can type URL manually
    }
    setUploadingImage(false);
  }

  async function handleSave(e) {
    e.preventDefault();
    const method = editingProject ? 'PUT' : 'POST';
    const path = editingProject
      ? `/admin/projects/${editingProject._id}`
      : '/admin/projects';
    const { ok } = await adminFetch(path, {
      method,
      body: JSON.stringify(form),
    });
    if (ok) {
      closeModal();
      loadProjects();
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this project?')) return;
    const { ok } = await adminFetch(`/admin/projects/${id}`, { method: 'DELETE' });
    if (ok) loadProjects();
  }

  async function handleFeaturedToggle(project) {
    await adminFetch(`/admin/projects/${project._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ featured: !project.featured }),
    });
    loadProjects();
  }

  async function handleOrderBlur(project, value) {
    const order = parseInt(value, 10);
    if (isNaN(order) || order === project.order) return;
    await adminFetch(`/admin/projects/${project._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ order }),
    });
    loadProjects();
  }

  return (
    <div>
      <div className="admin-section-header">
        <h2 className="admin-section-title">Projects</h2>
        <button className="admin-btn-primary" onClick={openAdd}>
          <FaPlus /> Add New
        </button>
      </div>

      {error && <div className="admin-error">{error}</div>}

      {loading ? (
        <p style={{ color: '#94a3b8' }}>Loading…</p>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Featured</th>
                <th>Order</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map(project => (
                <tr key={project._id}>
                  <td>
                    {project.imageUrl ? (
                      <img
                        src={project.imageUrl}
                        alt={project.title}
                        width={40}
                        height={40}
                        style={{ borderRadius: 6, objectFit: 'cover' }}
                      />
                    ) : (
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 6,
                          background: 'rgba(124,58,237,0.2)',
                        }}
                      />
                    )}
                  </td>
                  <td>{project.title}</td>
                  <td>
                    <span className="admin-badge-new">{project.category}</span>
                  </td>
                  <td>
                    <span className={`admin-badge-${project.status || 'live'}`}>{project.status || 'live'}</span>
                  </td>
                  <td>
                    <input
                      type="checkbox"
                      checked={!!project.featured}
                      onChange={() => handleFeaturedToggle(project)}
                      style={{ cursor: 'pointer' }}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      defaultValue={project.order}
                      onBlur={e => handleOrderBlur(project, e.target.value)}
                      className="admin-input"
                      style={{ width: 60, padding: '4px 8px' }}
                    />
                  </td>
                  <td>
                    <div className="admin-flex">
                      <button
                        className="admin-btn-ghost admin-btn-sm"
                        onClick={() => openEdit(project)}
                      >
                        <FaEdit />
                      </button>
                      <button
                        className="admin-btn-danger admin-btn-sm"
                        onClick={() => handleDelete(project._id)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {projects.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ color: '#94a3b8', textAlign: 'center' }}>
                    No projects yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="admin-modal-overlay" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="admin-modal">
            <div className="admin-modal-header">
              <span className="admin-modal-title">
                {editingProject ? 'Edit Project' : 'New Project'}
              </span>
              <button className="admin-modal-close" onClick={closeModal}>
                <FaTimes />
              </button>
            </div>

            <form className="admin-form" onSubmit={handleSave}>
              {/* Title */}
              <div className="admin-form-group">
                <label className="admin-form-label">Title</label>
                <input
                  className="admin-input"
                  value={form.title}
                  onChange={handleTitleChange}
                  required
                />
              </div>

              {/* Slug */}
              <div className="admin-form-group">
                <label className="admin-form-label">Slug</label>
                <input
                  className="admin-input"
                  value={form.slug}
                  onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                />
              </div>

              {/* Description */}
              <div className="admin-form-group">
                <label className="admin-form-label">Description</label>
                <textarea
                  className="admin-textarea"
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                />
              </div>

              {/* Tech Stack */}
              <div className="admin-form-group">
                <label className="admin-form-label">Tech Stack</label>
                <div className="tag-input-container">
                  {form.techStack.map(tag => (
                    <span key={tag} className="admin-tag">
                      {tag}
                      <button type="button" onClick={() => removeTag(tag)}>×</button>
                    </span>
                  ))}
                  <input
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={handleTagKeyDown}
                    placeholder="Add tag, press Enter"
                  />
                </div>
              </div>

              {/* Image URL + upload */}
              <div className="admin-form-group">
                <label className="admin-form-label">Image URL</label>
                <input
                  className="admin-input"
                  value={form.imageUrl}
                  onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))}
                  placeholder="https://…"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ marginTop: 8, color: '#94a3b8' }}
                />
                {uploadingImage && (
                  <span style={{ fontSize: 13, color: '#94a3b8' }}>Uploading…</span>
                )}
                {form.imageUrl && (
                  <img
                    className="admin-image-preview"
                    src={form.imageUrl}
                    alt="preview"
                  />
                )}
              </div>

              {/* Live URL */}
              <div className="admin-form-group">
                <label className="admin-form-label">Live URL</label>
                <input
                  className="admin-input"
                  value={form.liveUrl}
                  onChange={e => setForm(f => ({ ...f, liveUrl: e.target.value }))}
                  placeholder="https://…"
                />
              </div>

              {/* GitHub URL */}
              <div className="admin-form-group">
                <label className="admin-form-label">GitHub URL</label>
                <input
                  className="admin-input"
                  value={form.githubUrl}
                  onChange={e => setForm(f => ({ ...f, githubUrl: e.target.value }))}
                  placeholder="https://github.com/…"
                />
              </div>

              {/* Tagline */}
              <div className="admin-form-group">
                <label className="admin-form-label">Tagline</label>
                <input
                  className="admin-input"
                  value={form.tagline}
                  onChange={e => setForm(f => ({ ...f, tagline: e.target.value }))}
                  placeholder="Short project tagline"
                />
              </div>

              {/* Status */}
              <div className="admin-form-group">
                <label className="admin-form-label">Status</label>
                <select
                  className="admin-select"
                  value={form.status}
                  onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                >
                  <option value="live">live</option>
                  <option value="wip">wip</option>
                  <option value="archived">archived</option>
                </select>
              </div>

              {/* Telegram URL */}
              <div className="admin-form-group">
                <label className="admin-form-label">Telegram URL</label>
                <input
                  className="admin-input"
                  value={form.telegramUrl}
                  onChange={e => setForm(f => ({ ...f, telegramUrl: e.target.value }))}
                  placeholder="https://t.me/…"
                />
              </div>

              {/* Video URL */}
              <div className="admin-form-group">
                <label className="admin-form-label">Video URL</label>
                <input
                  className="admin-input"
                  value={form.videoUrl}
                  onChange={e => setForm(f => ({ ...f, videoUrl: e.target.value }))}
                  placeholder="https://youtube.com/watch?v=…"
                />
              </div>

              {/* Highlights */}
              <div className="admin-form-group">
                <label className="admin-form-label">Highlights</label>
                <div className="tag-input-container">
                  {form.highlights.map((tag, idx) => (
                    <span key={idx} className="admin-tag">
                      {tag}
                      <button
                        type="button"
                        onClick={() => setForm(f => ({ ...f, highlights: f.highlights.filter((_, i) => i !== idx) }))}
                      >×</button>
                    </span>
                  ))}
                  <input
                    value={highlightInput}
                    onChange={e => setHighlightInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault();
                        const tag = highlightInput.trim().replace(/,$/, '');
                        if (tag && !form.highlights.includes(tag)) {
                          setForm(f => ({ ...f, highlights: [...f.highlights, tag] }));
                        }
                        setHighlightInput('');
                      }
                    }}
                    placeholder="Add highlight, press Enter"
                  />
                </div>
              </div>

              {/* Features */}
              <div className="admin-form-group">
                <label className="admin-form-label">Features</label>
                {form.features.map((feat, idx) => (
                  <div key={idx} className="admin-flex" style={{ marginBottom: 6 }}>
                    <input
                      className="admin-input"
                      value={feat}
                      onChange={e => setForm(f => {
                        const updated = [...f.features];
                        updated[idx] = e.target.value;
                        return { ...f, features: updated };
                      })}
                      placeholder={`Feature ${idx + 1}`}
                    />
                    <button
                      type="button"
                      className="admin-btn-danger admin-btn-sm"
                      onClick={() => setForm(f => ({ ...f, features: f.features.filter((_, i) => i !== idx) }))}
                    >×</button>
                  </div>
                ))}
                <button
                  type="button"
                  className="admin-btn-ghost"
                  style={{ marginTop: 4 }}
                  onClick={() => setForm(f => ({ ...f, features: [...f.features, ''] }))}
                >
                  + Add Feature
                </button>
              </div>

              {/* Category */}
              <div className="admin-form-group">
                <label className="admin-form-label">Category</label>
                <select
                  className="admin-select"
                  value={form.category}
                  onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                >
                  <option value="Web">Web</option>
                  <option value="EdTech">EdTech</option>
                  <option value="AI">AI</option>
                  <option value="Backend">Backend</option>
                </select>
              </div>

              {/* Featured + Order */}
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Featured</label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))}
                    />
                    Featured project
                  </label>
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Order</label>
                  <input
                    className="admin-input"
                    type="number"
                    value={form.order}
                    onChange={e => setForm(f => ({ ...f, order: parseInt(e.target.value, 10) || 0 }))}
                  />
                </div>
              </div>

              <div className="admin-flex" style={{ justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="admin-btn-ghost" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  {editingProject ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
