// In production or behind reverse proxy, use VITE_API_BASE_URL or fallback to relative /api/v1
// When running locally on dev port 8088, connects directly to FastAPI on 8008
const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string) ||
  (typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
  window.location.port === '8088'
    ? 'http://127.0.0.1:8008/api/v1'
    : '/api/v1');

export async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  try {
    const res = await fetch(url, { ...options, headers });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP Error ${res.status}`);
    }
    const json = await res.json();
    if (json && typeof json === 'object' && 'data' in json) {
      return json.data as T;
    }
    return json as T;
  } catch (err: unknown) {
    console.warn(`API call failed for ${endpoint}, falling back or throwing`, err);
    throw err;
  }
}
