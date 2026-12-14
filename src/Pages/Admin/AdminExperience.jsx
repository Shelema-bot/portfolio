import { useState, useEffect } from 'react';
import { FaPlus, FaTimes, FaEdit, FaTrash } from 'react-icons/fa';
import { adminFetch } from '../../hooks/useAdminApi';
import './Admin.css';

const EMPTY_FORM = {
  type: 'work',
  title: '',
  organization: '',
  location: '',
  startDate: '',
  endDate: '',
  current: false,
  description: '',
  technologies: [],
  order: 0,
};

function formatPeriod(item) {
  const start = item.startDate ? item.startDate.slice(0, 7) : '';
  const end = item.current ? 'Present' : item.endDate ? item.endDate.slice(0, 7) : '';
  if (!start && !end) return '—';
  if (!end) return start;
  return `${start} – ${end}`;
}

export default function AdminExperience() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [activeTab, setActiveTab] = useState('work');
  const [form, setForm] = useState(EMPTY_FORM);
  const [tagInput, setTagInput] = useState('');

  async function loadItems() {
    setLoading(true);
    setError('');
    const { ok, data } = await adminFetch('/admin/experience');
    if (ok) {
      setItems(data.experience || data || []);
    } else {
      setError('Failed to load experience.');
    }
    setLoading(false);
  }

  useEffect(() => { loadItems(); }, []);

  const filtered = items.filter(i => i.type === activeTab);

  function openAdd() {
    setEditingItem(null);
    setForm({ ...EMPTY_FORM, type: activeTab });
    setTagInput('');
    setShowModal(true);
  }

  function openEdit(item) {
    setEditingItem(item);
    setForm({
      type: item.type || 'work',
      title: item.title || '',
      organization: item.organization || '',
      location: item.location || '',
      startDate: item.startDate ? item.startDate.slice(0, 7) : '',
      endDate: item.endDate ? item.endDate.slice(0, 7) : '',
      current: item.current || false,
      description: item.description || '',
      technologies: item.technologies || [],
      order: item.order || 0,
    });
    setTagInput('');
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditingItem(null);
  }

  function handleTagKeyDown(e) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const tag = tagInput.trim().replace(/,$/, '');
      if (tag && !form.technologies.includes(tag)) {
        setForm(f => ({ ...f, technologies: [...f.technologies, tag] }));
      }
      setTagInput('');
    }
  }

  function removeTag(tag) {
    setForm(f => ({ ...f, technologies: f.technologies.filter(t => t !== tag) }));
  }

  async function handleSave(e) {
    e.preventDefault();
    const method = editingItem ? 'PUT' : 'POST';
    const path = editingItem
      ? `/admin/experience/${editingItem._id}`
      : '/admin/experience';
    const { ok } = await adminFetch(path, {
      method,
      body: JSON.stringify(form),
    });
    if (ok) {
      closeModal();
      loadItems();
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this entry?')) return;
    const { ok } = await adminFetch(`/admin/experience/${id}`, { method: 'DELETE' });
    if (ok) loadItems();
  }

  return (
    <div>
      <div className="admin-section-header">
        <h2 className="admin-section-title">Experience</h2>
        <button className="admin-btn-primary" onClick={openAdd}>
          <FaPlus /> Add New
        </button>
      </div>

      {error && <div className="admin-error">{error}</div>}

      <div className="admin-tabs">
        {['work', 'education', 'award'].map(tab => (
          <button
            key={tab}
            className={`admin-tab${activeTab === tab ? ' active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: '#94a3b8' }}>Loading…</p>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Organization</th>
                <th>Period</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item._id}>
                  <td>{item.title}</td>
                  <td>{item.organization}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatPeriod(item)}</td>
                  <td>
                    <div className="admin-flex">
                      <button
                        className="admin-btn-ghost admin-btn-sm"
                        onClick={() => openEdit(item)}
                      >
                        <FaEdit />
                      </button>
                      <button
                        className="admin-btn-danger admin-btn-sm"
                        onClick={() => handleDelete(item._id)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ color: '#94a3b8', textAlign: 'center' }}>
                    No {activeTab} entries yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div
          className="admin-modal-overlay"
          onClick={e => e.target === e.currentTarget && closeModal()}
        >
          <div className="admin-modal">
            <div className="admin-modal-header">
              <span className="admin-modal-title">
                {editingItem ? 'Edit Entry' : 'New Entry'}
              </span>
              <button className="admin-modal-close" onClick={closeModal}>
                <FaTimes />
              </button>
            </div>

            <form className="admin-form" onSubmit={handleSave}>
              {/* Type */}
              <div className="admin-form-group">
                <label className="admin-form-label">Type</label>
                <select
                  className="admin-select"
                  value={form.type}
                  onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                >
                  <option value="work">Work</option>
                  <option value="education">Education</option>
                  <option value="award">Award</option>
                </select>
              </div>

              {/* Title */}
              <div className="admin-form-group">
                <label className="admin-form-label">Title</label>
                <input
                  className="admin-input"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  required
                />
              </div>

              {/* Organization */}
              <div className="admin-form-group">
                <label className="admin-form-label">Organization</label>
                <input
                  className="admin-input"
                  value={form.organization}
                  onChange={e => setForm(f => ({ ...f, organization: e.target.value }))}
                />
              </div>

              {/* Location */}
              <div className="admin-form-group">
                <label className="admin-form-label">Location</label>
                <input
                  className="admin-input"
                  value={form.location}
                  onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                />
              </div>

              {/* Dates */}
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Start Date</label>
                  <input
                    className="admin-input"
                    type="month"
                    value={form.startDate}
                    onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                  />
                </div>
                {!form.current && (
                  <div className="admin-form-group">
                    <label className="admin-form-label">End Date</label>
                    <input
                      className="admin-input"
                      type="month"
                      value={form.endDate}
                      onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                    />
                  </div>
                )}
              </div>

              {/* Current */}
              <div className="admin-form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.current}
                    onChange={e => setForm(f => ({ ...f, current: e.target.checked }))}
                  />
                  <span className="admin-form-label" style={{ margin: 0 }}>Currently ongoing</span>
                </label>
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

              {/* Technologies */}
              <div className="admin-form-group">
                <label className="admin-form-label">Technologies</label>
                <div className="tag-input-container">
                  {form.technologies.map(tag => (
                    <span key={tag} className="admin-tag">
                      {tag}
                      <button type="button" onClick={() => removeTag(tag)}>×</button>
                    </span>
                  ))}
                  <input
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={handleTagKeyDown}
                    placeholder="Add tech, press Enter"
                  />
                </div>
              </div>

              {/* Order */}
              <div className="admin-form-group">
                <label className="admin-form-label">Order</label>
                <input
                  className="admin-input"
                  type="number"
                  value={form.order}
                  onChange={e => setForm(f => ({ ...f, order: parseInt(e.target.value, 10) || 0 }))}
                />
              </div>

              <div className="admin-flex" style={{ justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="admin-btn-ghost" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  {editingItem ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
