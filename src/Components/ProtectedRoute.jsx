import { Navigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';

export default function ProtectedRoute({ children }) {
  const { admin, loading } = useAdminAuth();

  if (loading) {
    return (
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#050816'}}>
        <div style={{color: '#7C3AED', fontSize: '1.5rem'}}>Loading...</div>
      </div>
    );
  }

  if (!admin) return <Navigate to="/enyuuati/login" replace />;

  return children;
}
