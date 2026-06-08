const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('access_token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Ensure endpoint starts with slash and has trailing slash if it doesn't have query params
  let urlPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  if (!urlPath.includes('?') && !urlPath.endsWith('/')) {
      urlPath += '/';
  }

  const res = await fetch(`${BASE_URL}${urlPath}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    // Handle token refresh logic here or dispatch event to logout
    console.error('Unauthorized: Token expired or invalid');
    // window.dispatchEvent(new Event('unauthorized'));
  }

  if (!res.ok) {
    let errorMsg = `API error ${res.status}: ${res.statusText}`;
    try {
      const data = await res.json();
      errorMsg = data.detail || data.error || data;
      if (typeof errorMsg === 'object') {
        errorMsg = JSON.stringify(errorMsg);
      }
    } catch(e) {}
    throw new Error(errorMsg);
  }
  
  if (res.status === 204) return null;
  return res.json();
}

export default apiFetch;
