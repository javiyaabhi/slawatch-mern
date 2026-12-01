const RAW_BASE = (import.meta.env.VITE_API_URL || '/api').trim().replace(/\/+$/, '');
const BASE = /^https?:\/\//i.test(RAW_BASE) && !/\/api$/i.test(RAW_BASE) ? `${RAW_BASE}/api` : RAW_BASE;

let csrfToken = '';
export function setCsrf(token) { csrfToken = token || ''; }

export function apiUrl(path) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${cleanPath}`;
}

export async function api(path, options = {}) {
  const method = options.method || 'GET';
  let response;
  try {
    response = await fetch(apiUrl(path), {
      method, credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...(method !== 'GET' ? { 'X-CSRF-Token': csrfToken } : {}) },
      ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
      signal: options.signal
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Unable to reach the server. Check that the Express API is running.');
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.message || 'Something went wrong');
    error.status = response.status;
    error.details = result.errors;
    throw error;
  }
  return result;
}

export async function downloadFile(path, fallbackFilename) {
  let response;
  try {
    response = await fetch(apiUrl(path), { method: 'GET', credentials: 'include' });
  } catch {
    throw new Error('Unable to reach the server to download the report.');
  }
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.message || 'Unable to export report');
  }
  const blob = await response.blob();
  const disposition = response.headers.get('Content-Disposition') || '';
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const filename = match?.[1] || fallbackFilename;
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}
