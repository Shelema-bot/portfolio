import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useDocumentSEO } from '../../hooks/useDocumentSEO';
import {
  FaTachometerAlt, FaNewspaper, FaProjectDiagram, FaStar, FaBriefcase,
  FaUser, FaEnvelope, FaSignOutAlt, FaBars, FaTimes
} from 'react-icons/fa';
import './Admin.css';

const NAV_LINKS = [
  { to: '/enyuuati/dashboard', icon: <FaTachometerAlt />, label: 'Dashboard' },
  { to: '/enyuuati/blog', icon: <FaNewspaper />, label: 'Blog Management' },
  { to: '/enyuuati/projects', icon: <FaProjectDiagram />, label: 'Projects' },
  { to: '/enyuuati/skills', icon: <FaStar />, label: 'Skills' },
  { to: '/enyuuati/experience', icon: <FaBriefcase />, label: 'Experience' },
  { to: '/enyuuati/profile', icon: <FaUser />, label: 'Profile' },
  { to: '/enyuuati/messages', icon: <FaEnvelope />, label: 'Messages' },
];

export default function AdminLayout() {
  useDocumentSEO({
    title: 'Admin Panel | Shelema Dev',
    description: 'Private admin panel.',
    path: '/enyuuati',
    robots: 'noindex, nofollow',
  });
  const { admin, logout } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className={`admin-sidebar${sidebarOpen ? ' open' : ''}`}>
        <div className="admin-sidebar-logo">Shelema.dev</div>
        <nav className="admin-nav">
          {NAV_LINKS.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              {link.icon}
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div style={{padding: '16px'}}>
          <button className="admin-btn-ghost" style={{width: '100%'}} onClick={logout}>
            <FaSignOutAlt style={{marginRight: 6}} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="admin-main">
        <div className="admin-topbar">
          <button
            className="admin-hamburger"
            onClick={() => setSidebarOpen(o => !o)}
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>
          <span className="admin-topbar-email">{admin?.email}</span>
          <button className="admin-btn-ghost admin-btn-sm" onClick={logout}>
            <FaSignOutAlt /> Sign Out
          </button>
        </div>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
