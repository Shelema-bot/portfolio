import { useState, useEffect } from 'react';
import { adminFetch } from '../../hooks/useAdminApi';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentMessages, setRecentMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [statsRes, msgsRes] = await Promise.all([
        adminFetch('/admin/dashboard'),
        adminFetch('/admin/messages?limit=5'),
      ]);
      if (statsRes.ok) setStats(statsRes.data);
      else setError('Failed to load dashboard data');
      if (msgsRes.ok) setRecentMessages(msgsRes.data?.messages || msgsRes.data || []);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <div style={{color: '#94a3b8', padding: 32}}>Loading dashboard...</div>;
  if (error) return <div className="admin-error">{error}</div>;

  return (
    <div>
      <h1 className="admin-section-title" style={{marginBottom: 24}}>Admin Dashboard</h1>
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-number">{stats?.projects ?? 0}</div>
          <div className="admin-stat-label">Projects</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-number">{stats?.skills ?? 0}</div>
          <div className="admin-stat-label">Skills</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-number">{stats?.unreadMessages ?? 0}</div>
          <div className="admin-stat-label">Unread Messages</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-number">{stats?.publishedPosts ?? 0}</div>
          <div className="admin-stat-label">Published Articles</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-number">{stats?.draftPosts ?? 0}</div>
          <div className="admin-stat-label">Draft Articles</div>
        </div>
      </div>

      <div className="admin-section-header">
        <h2 className="admin-section-title" style={{fontSize: '1.1rem'}}>Recent Messages</h2>
      </div>
      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Subject</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {recentMessages.length === 0 ? (
              <tr>
                <td colSpan={4} style={{textAlign: 'center', color: '#94a3b8'}}>No messages yet</td>
              </tr>
            ) : recentMessages.map(m => (
              <tr key={m._id}>
                <td>{m.name}</td>
                <td className="admin-truncate">{m.subject || m.message?.slice(0, 50)}</td>
                <td>{new Date(m.createdAt).toLocaleDateString()}</td>
                <td>
                  {m.read
                    ? <span className="admin-badge-read">Read</span>
                    : <span className="admin-badge-new">New</span>
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
