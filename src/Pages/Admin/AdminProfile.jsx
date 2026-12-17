import { useState, useEffect } from 'react';
import { adminFetch } from '../../hooks/useAdminApi';
import './Admin.css';

const API_URL = import.meta.env.VITE_API_URL || '';

const EMPTY_FORM = {
  name: '',
  title: '',
  bio: '',
  location: '',
  email: '',
  photoUrl: '',
  socials: {
    github: '',
    linkedin: '',
    telegram: '',
    youtube: '',
    tiktok: '',
    facebook: '',
  },
  resumeUrl: '',
};

export default function AdminProfile() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Password change state
  const [pwForm, setPwForm] = useState({ newPassword: '', confirmPassword: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwError, setPwError] = useState('');

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      const { ok, data } = await adminFetch('/admin/profile');
      if (ok && data) {
        const profile = data.profile || data;
        setForm({
          name: profile.name || '',
          title: profile.title || '',
          bio: profile.bio || '',
          location: profile.location || '',
          email: profile.email || '',
          photoUrl: profile.photoUrl || '',
          socials: {
            github: profile.socials?.github || '',
            linkedin: profile.socials?.linkedin || '',
            telegram: profile.socials?.telegram || '',
            youtube: profile.socials?.youtube || '',
            tiktok: profile.socials?.tiktok || '',
            facebook: profile.socials?.facebook || '',
          },
          resumeUrl: profile.resumeUrl || '',
        });
      }
      setLoading(false);
    }
    loadProfile();
  }, []);

  function setField(key, value) {
    setForm(f => ({ ...f, [key]: value }));
  }

  function setSocial(key, value) {
    setForm(f => ({ ...f, socials: { ...f.socials, [key]: value } }));
  }

  async function handlePhotoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingPhoto(true);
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
        setField('photoUrl', data.url);
      }
    } catch {
      // silent — user can type URL manually
    }
    setUploadingPhoto(false);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    const { ok } = await adminFetch('/admin/profile', {
      method: 'PUT',
      body: JSON.stringify(form),
    });
    if (ok) {
      setSuccess('Profile saved successfully.');
      setTimeout(() => setSuccess(''), 3000);
    } else {
      setError('Failed to save profile.');
    }
    setSaving(false);
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');
    if (pwForm.newPassword.length < 8) {
      setPwError('Password must be at least 8 characters.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('Passwords do not match.');
      return;
    }
    setPwSaving(true);
    const { ok, data } = await adminFetch('/admin/change-password', {
      method: 'POST',
      body: JSON.stringify({ password: pwForm.newPassword }),
    });
    if (ok) {
      setPwSuccess('Password changed successfully.');
      setPwForm({ newPassword: '', confirmPassword: '' });
      setTimeout(() => setPwSuccess(''), 3000);
    } else {
      setPwError(data?.error || 'Failed to update password.');
    }
    setPwSaving(false);
  }

  if (loading) return <p style={{ color: '#94a3b8' }}>Loading…</p>;

  return (
    <div>
      <div className="admin-section-header">
        <h2 className="admin-section-title">Profile</h2>
      </div>

      {error && <div className="admin-error">{error}</div>}
      {success && <div className="admin-success">{success}</div>}

      <form className="admin-form" onSubmit={handleSave}>
        {/* Basic Info */}
        <h3 style={{ color: '#e2e8f0', fontFamily: 'var(--font-heading, Space Grotesk, sans-serif)', marginBottom: 4 }}>
          Basic Info
        </h3>

        <div className="admin-form-group">
          <label className="admin-form-label">Name</label>
          <input
            className="admin-input"
            value={form.name}
            onChange={e => setField('name', e.target.value)}
          />
        </div>

        <div className="admin-form-group">
          <label className="admin-form-label">Title</label>
          <input
            className="admin-input"
            value={form.title}
            onChange={e => setField('title', e.target.value)}
          />
        </div>

        <div className="admin-form-group">
          <label className="admin-form-label">Bio</label>
          <textarea
            className="admin-textarea"
            value={form.bio}
            onChange={e => setField('bio', e.target.value)}
          />
        </div>

        {/* Contact */}
        <h3 style={{ color: '#e2e8f0', fontFamily: 'var(--font-heading, Space Grotesk, sans-serif)', marginTop: 8, marginBottom: 4 }}>
          Contact
        </h3>

        <div className="admin-form-row">
          <div className="admin-form-group">
            <label className="admin-form-label">Location</label>
            <input
              className="admin-input"
              value={form.location}
              onChange={e => setField('location', e.target.value)}
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label">Email</label>
            <input
              className="admin-input"
              type="email"
              value={form.email}
              onChange={e => setField('email', e.target.value)}
            />
          </div>
        </div>

        {/* Photo */}
        <h3 style={{ color: '#e2e8f0', fontFamily: 'var(--font-heading, Space Grotesk, sans-serif)', marginTop: 8, marginBottom: 4 }}>
          Photo
        </h3>

        {form.photoUrl && (
          <img
            className="admin-image-preview"
            src={form.photoUrl}
            alt="Profile photo"
            style={{ maxWidth: 160, maxHeight: 160, borderRadius: '50%', objectFit: 'cover' }}
          />
        )}
        <div className="admin-form-group">
          <label className="admin-form-label">Photo URL</label>
          <input
            className="admin-input"
            value={form.photoUrl}
            onChange={e => setField('photoUrl', e.target.value)}
            placeholder="https://…"
          />
          <input
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            style={{ marginTop: 8, color: '#94a3b8' }}
          />
          {uploadingPhoto && (
            <span style={{ fontSize: 13, color: '#94a3b8' }}>Uploading…</span>
          )}
        </div>

        {/* Social Links */}
        <h3 style={{ color: '#e2e8f0', fontFamily: 'var(--font-heading, Space Grotesk, sans-serif)', marginTop: 8, marginBottom: 4 }}>
          Social Links
        </h3>

        {['github', 'linkedin', 'telegram', 'youtube', 'tiktok', 'facebook'].map(key => (
          <div className="admin-form-group" key={key}>
            <label className="admin-form-label">{key.charAt(0).toUpperCase() + key.slice(1)}</label>
            <input
              className="admin-input"
              value={form.socials[key]}
              onChange={e => setSocial(key, e.target.value)}
              placeholder={`https://…`}
            />
          </div>
        ))}

        {/* Resume */}
        <h3 style={{ color: '#e2e8f0', fontFamily: 'var(--font-heading, Space Grotesk, sans-serif)', marginTop: 8, marginBottom: 4 }}>
          Resume
        </h3>

        <div className="admin-form-group">
          <label className="admin-form-label">Resume URL</label>
          <input
            className="admin-input"
            value={form.resumeUrl}
            onChange={e => setField('resumeUrl', e.target.value)}
            placeholder="https://…"
          />
        </div>

        <div style={{ marginTop: 8 }}>
          <button type="submit" className="admin-btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save Profile'}
          </button>
        </div>
      </form>

      {/* Change Password Section */}
      <div style={{ marginTop: 32, borderTop: '1px solid #334155', paddingTop: 24 }}>
        <h3 style={{ color: '#e2e8f0', fontFamily: 'var(--font-heading, Space Grotesk, sans-serif)', marginBottom: 12 }}>
          Change Password
        </h3>

        {pwError && <div className="admin-error">{pwError}</div>}
        {pwSuccess && <div className="admin-success">{pwSuccess}</div>}

        <form className="admin-form" onSubmit={handleChangePassword}>
          <div className="admin-form-group">
            <label className="admin-form-label">New Password</label>
            <input
              className="admin-input"
              type="password"
              value={pwForm.newPassword}
              onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))}
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label">Confirm New Password</label>
            <input
              className="admin-input"
              type="password"
              value={pwForm.confirmPassword}
              onChange={e => setPwForm(f => ({ ...f, confirmPassword: e.target.value }))}
              placeholder="Repeat new password"
              autoComplete="new-password"
            />
          </div>
          <div style={{ marginTop: 8 }}>
            <button type="submit" className="admin-btn-primary" disabled={pwSaving}>
              {pwSaving ? 'Updating…' : 'Change Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
