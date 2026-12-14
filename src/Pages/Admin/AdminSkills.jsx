import { useState, useEffect } from 'react';
import { FaPlus, FaTimes, FaEdit, FaTrash } from 'react-icons/fa';
import { adminFetch } from '../../hooks/useAdminApi';
import './Admin.css';

const EMPTY_FORM = { name: '', category: 'frontend', level: 50, order: 0 };

export default function AdminSkills() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  async function loadSkills() {
    setLoading(true);
    setError('');
    const { ok, data } = await adminFetch('/admin/skills');
    if (ok) {
      setSkills(data.skills || data || []);
    } else {
      setError('Failed to load skills.');
    }
    setLoading(false);
  }

  useEffect(() => { loadSkills(); }, []);

  function openAdd() {
    setEditingSkill(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  }

  function openEdit(skill) {
    setEditingSkill(skill);
    setForm({
      name: skill.name || '',
      category: skill.category || 'frontend',
      level: skill.level ?? 50,
      order: skill.order || 0,
    });
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditingSkill(null);
  }

  async function handleSave(e) {
    e.preventDefault();
    const method = editingSkill ? 'PUT' : 'POST';
    const path = editingSkill
      ? `/admin/skills/${editingSkill._id}`
      : '/admin/skills';
    const { ok } = await adminFetch(path, {
      method,
      body: JSON.stringify(form),
    });
    if (ok) {
      closeModal();
      loadSkills();
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this skill?')) return;
    const { ok } = await adminFetch(`/admin/skills/${id}`, { method: 'DELETE' });
    if (ok) loadSkills();
  }

  return (
    <div>
      <div className="admin-section-header">
        <h2 className="admin-section-title">Skills</h2>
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
                <th>Name</th>
                <th>Category</th>
                <th>Level</th>
                <th>Order</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {skills.map(skill => (
                <tr key={skill._id}>
                  <td>{skill.name}</td>
                  <td>
                    <span className="admin-badge-new">{skill.category}</span>
                  </td>
                  <td>
                    <div className="admin-flex">
                      <div className="admin-progress">
                        <div
                          className="admin-progress-bar"
                          style={{ width: `${skill.level}%` }}
                        />
                      </div>
                      <span style={{ fontSize: 12, color: '#94a3b8' }}>{skill.level}%</span>
                    </div>
                  </td>
                  <td>{skill.order}</td>
                  <td>
                    <div className="admin-flex">
                      <button
                        className="admin-btn-ghost admin-btn-sm"
                        onClick={() => openEdit(skill)}
                      >
                        <FaEdit />
                      </button>
                      <button
                        className="admin-btn-danger admin-btn-sm"
                        onClick={() => handleDelete(skill._id)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {skills.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ color: '#94a3b8', textAlign: 'center' }}>
                    No skills yet.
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
                {editingSkill ? 'Edit Skill' : 'New Skill'}
              </span>
              <button className="admin-modal-close" onClick={closeModal}>
                <FaTimes />
              </button>
            </div>

            <form className="admin-form" onSubmit={handleSave}>
              {/* Name */}
              <div className="admin-form-group">
                <label className="admin-form-label">Name</label>
                <input
                  className="admin-input"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  required
                />
              </div>

              {/* Category */}
              <div className="admin-form-group">
                <label className="admin-form-label">Category</label>
                <select
                  className="admin-select"
                  value={form.category}
                  onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                >
                  <option value="frontend">Frontend</option>
                  <option value="backend">Backend</option>
                  <option value="database">Database</option>
                  <option value="tools">Tools</option>
                </select>
              </div>

              {/* Level */}
              <div className="admin-form-group">
                <label className="admin-form-label">Level — {form.level}%</label>
                <div className="admin-flex">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={form.level}
                    onChange={e => setForm(f => ({ ...f, level: parseInt(e.target.value, 10) }))}
                    style={{ flex: 1 }}
                  />
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={form.level}
                    onChange={e => setForm(f => ({ ...f, level: parseInt(e.target.value, 10) || 0 }))}
                    className="admin-input"
                    style={{ width: 70 }}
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
                  {editingSkill ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
