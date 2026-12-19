import { Link } from 'react-router-dom';
import { useDocumentSEO } from '../../hooks/useDocumentSEO';
import './NotFound.css';

export default function NotFound() {
  useDocumentSEO({
    title: 'Page Not Found | Shelema Dev',
    description: 'The requested page could not be found on Shelema Dev.',
    path: '/404',
    robots: 'noindex, nofollow',
  });
  return (
    <div className="notfound-page">
      <div className="notfound-content">
        <div className="notfound-code">404</div>
        <h1 className="notfound-title">Page not found</h1>
        <p className="notfound-message">The page you're looking for doesn't exist.</p>
        <Link to="/" className="notfound-btn">← Back to Home</Link>
      </div>
    </div>
  );
}
