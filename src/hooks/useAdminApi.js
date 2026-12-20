const API_BASE = import.meta.env.VITE_API_URL || '';

export async function adminFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}/api${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  if (res.status === 401) {
    window.location.href = '/enyuuati/login';
    return { ok: false, status: 401 };
  }
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export default adminFetch;
