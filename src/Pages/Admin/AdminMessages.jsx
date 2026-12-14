import { useState, useEffect } from 'react';
import { FaTimes, FaEnvelopeOpen, FaEnvelope, FaTrash, FaReply } from 'react-icons/fa';
import { adminFetch } from '../../hooks/useAdminApi';
import './Admin.css';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [showModal, setShowModal] = useState(false);

  async function loadMessages() {
    setLoading(true);
    setError('');
    const { ok, data } = await adminFetch('/admin/messages');
    if (ok) {
      setMessages(data.messages || data || []);
    } else {
      setError('Failed to load messages.');
    }
    setLoading(false);
  }

  useEffect(() => { loadMessages(); }, []);

  const filtered = filter === 'unread'
    ? messages.filter(m => !m.read)
    : messages;

  function openMessage(msg) {
    setSelectedMessage(msg);
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setSelectedMessage(null);
  }

  function handleReply(msg) {
    const subject = msg.subject ? encodeURIComponent(msg.subject) : '';
    window.open(`mailto:${msg.email}?subject=Re: ${subject}`);
  }

  async function handleToggleRead(msg) {
    const { ok, data } = await adminFetch(`/admin/messages/${msg._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ read: !msg.read }),
    });
    if (ok) {
      const updated = data.message || { ...msg, read: !msg.read };
      setMessages(prev => prev.map(m => m._id === msg._id ? { ...m, read: updated.read } : m));
      if (selectedMessage?._id === msg._id) {
        setSelectedMessage(prev => ({ ...prev, read: updated.read }));
      }
    }
  }

  async function handleDelete(msg) {
    if (!window.confirm('Delete this message?')) return;
    const { ok } = await adminFetch(`/admin/messages/${msg._id}`, { method: 'DELETE' });
    if (ok) {
      closeModal();
      loadMessages();
    }
  }

  const unreadCount = messages.filter(m => !m.read).length;

  return (
    <div>
      <div className="admin-section-header">
        <h2 className="admin-section-title">
          Messages
          {unreadCount > 0 && (
            <span className="admin-badge-unread">{unreadCount}</span>
          )}
        </h2>
      </div>

      {error && <div className="admin-error">{error}</div>}

      <div className="admin-tabs">
        <button
          className={`admin-tab${filter === 'all' ? ' active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({messages.length})
        </button>
        <button
          className={`admin-tab${filter === 'unread' ? ' active' : ''}`}
          onClick={() => setFilter('unread')}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {loading ? (
        <p style={{ color: '#94a3b8' }}>Loading…</p>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Subject</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(msg => (
                <tr key={msg._id} style={{ opacity: msg.read ? 0.7 : 1 }}>
                  <td>{msg.name}</td>
                  <td className="admin-truncate">{msg.email}</td>
                  <td className="admin-truncate">
                    {msg.subject
                      ? msg.subject.length > 50
                        ? msg.subject.slice(0, 50) + '…'
                        : msg.subject
                      : msg.message
                        ? msg.message.slice(0, 50) + (msg.message.length > 50 ? '…' : '')
                        : '—'}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatDate(msg.createdAt)}</td>
                  <td>
                    {msg.read ? (
                      <span className="admin-badge-read">Read</span>
                    ) : (
                      <span className="admin-badge-new">New</span>
                    )}
                  </td>
                  <td>
                    <button
                      className="admin-btn-ghost admin-btn-sm"
                      onClick={() => openMessage(msg)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ color: '#94a3b8', textAlign: 'center' }}>
                    No messages.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && selectedMessage && (
        <div
          className="admin-modal-overlay"
          onClick={e => e.target === e.currentTarget && closeModal()}
        >
          <div className="admin-modal">
            <div className="admin-modal-header">
              <span className="admin-modal-title">Message</span>
              <button className="admin-modal-close" onClick={closeModal}>
                <FaTimes />
              </button>
            </div>

            <div style={{ marginBottom: 16 }}>
              <p style={{ color: '#94a3b8', fontSize: 13, marginBottom: 4 }}>From</p>
              <p style={{ color: '#e2e8f0', fontWeight: 600 }}>{selectedMessage.name}</p>
              <p style={{ color: '#94a3b8', fontSize: 13 }}>{selectedMessage.email}</p>
            </div>

            {selectedMessage.subject && (
              <div style={{ marginBottom: 16 }}>
                <p style={{ color: '#94a3b8', fontSize: 13, marginBottom: 4 }}>Subject</p>
                <p style={{ color: '#e2e8f0' }}>{selectedMessage.subject}</p>
              </div>
            )}

            <div style={{ marginBottom: 16 }}>
              <p style={{ color: '#94a3b8', fontSize: 13, marginBottom: 4 }}>Date</p>
              <p style={{ color: '#e2e8f0' }}>{formatDate(selectedMessage.createdAt)}</p>
            </div>

            <div style={{ marginBottom: 24 }}>
              <p style={{ color: '#94a3b8', fontSize: 13, marginBottom: 8 }}>Message</p>
              <p
                style={{
                  color: '#e2e8f0',
                  lineHeight: 1.7,
                  background: 'rgba(124,58,237,0.05)',
                  borderRadius: 8,
                  padding: '12px 16px',
                  whiteSpace: 'pre-wrap',
                  border: '1px solid rgba(124,58,237,0.15)',
                }}
              >
                {selectedMessage.message}
              </p>
            </div>

            <div className="admin-flex" style={{ flexWrap: 'wrap', gap: 8 }}>
              <button
                className="admin-btn-primary"
                onClick={() => handleReply(selectedMessage)}
              >
                <FaReply /> Reply
              </button>

              <button
                className="admin-btn-ghost"
                onClick={() => handleToggleRead(selectedMessage)}
              >
                {selectedMessage.read ? (
                  <><FaEnvelope /> Mark Unread</>
                ) : (
                  <><FaEnvelopeOpen /> Mark Read</>
                )}
              </button>

              <button
                className="admin-btn-danger"
                onClick={() => handleDelete(selectedMessage)}
                style={{ marginLeft: 'auto' }}
              >
                <FaTrash /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
