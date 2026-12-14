import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <div style={{minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',background:'#050816',color:'#e2e8f0'}}>
      <h1 style={{fontSize:'8rem',fontWeight:700,color:'#7C3AED',margin:0}}>404</h1>
      <p style={{fontSize:'1.5rem',marginBottom:8}}>Page not found</p>
      <p style={{color:'#94a3b8',marginBottom:24}}>The page you're looking for doesn't exist.</p>
      <Link to="/" style={{background:'#7C3AED',color:'#fff',padding:'10px 24px',borderRadius:8,textDecoration:'none',fontWeight:600}}>← Back to Home</Link>
    </div>
  );
}
