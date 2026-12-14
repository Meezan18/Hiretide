// api.js
// ---------------------------------------------------------------
// Every call from the frontend to the backend goes through here.
// Keeping it in one place means: the token is always attached,
// errors are always handled the same way, and if the API address
// changes, you change it in ONE file.
// ---------------------------------------------------------------

const TOKEN_KEY = 'hiretide_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Error thrown for any non-2xx response. Carries status + field errors. */
export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details || {};
  }
}

// Called when the server says our token is invalid (401).
// AuthContext sets this so the app can log the user out.
let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

async function request(method, path, body) {
  const headers = {};
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    // fetch itself only fails when the server can't be reached at all
    throw new ApiError(0, 'Cannot reach the server. Is the backend running (npm run dev in /server)?');
  }

  // 204 No Content has no body to parse
  const data = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && token) onUnauthorized();
    throw new ApiError(response.status, data?.error || `Request failed (${response.status})`, data?.details);
  }
  return data;
}

// The functions pages actually call. Each one = one backend endpoint.
export const api = {
  register: (body) => request('POST', '/auth/register', body),
  login: (body) => request('POST', '/auth/login', body),
  me: () => request('GET', '/auth/me'),

  getProfile: () => request('GET', '/profile'),
  updateProfile: (body) => request('PUT', '/profile', body),

  listApplications: (params = {}) => {
    const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
    return request('GET', `/applications${query ? `?${query}` : ''}`);
  },
  getStats: () => request('GET', '/applications/stats'),
  getApplication: (id) => request('GET', `/applications/${id}`),
  createApplication: (body) => request('POST', '/applications', body),
  updateApplication: (id, body) => request('PATCH', `/applications/${id}`, body),
  deleteApplication: (id) => request('DELETE', `/applications/${id}`),
  matchApplication: (id, useAi = true) => request('POST', `/applications/${id}/match`, { useAi }),
};
