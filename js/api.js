import { API_BASE_URL } from './config.js';
import { state } from './state.js';

export function formatCoord(val) {
  if (val === null || val === undefined) return null;
  return Number(val).toFixed(4);
}

export async function request(path, options = {}) {
  const normalizedBase = API_BASE_URL.endsWith('/') ? API_BASE_URL : API_BASE_URL + '/';
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  const url = `${normalizedBase}${cleanPath}`;

  const headers = { ...(options.headers || {}) };

  // Add Auth Token if available and not login endpoint
  if (!path.includes('auth/login')) {
    const token = state.state.sessionToken;
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  // If body is JSON object, serialize and set content-type
  let body = options.body;
  if (body && typeof body === 'object' && !(body instanceof FormData) && !(body instanceof Blob)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      body,
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (response.status === 401) {
      state.logout();
      window.location.hash = '#login';
      throw new Error('Session expired. Please log in again.');
    }

    if (!response.ok) {
      let errorMessage = `HTTP Error ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();
        if (errorData?.error?.message) {
          errorMessage = errorData.error.message;
        }
      } catch (_) {
        // Non-JSON error body
      }
      throw new Error(errorMessage);
    }

    return response;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please check your internet connection.');
    }
    throw err;
  }
}

export const api = {
  login: async (device_uuid) => {
    const resp = await request('api/v1/auth/login', {
      method: 'POST',
      body: { device_uuid }
    });
    return resp.json();
  },

  logout: async () => {
    const resp = await request('api/v1/auth/logout', { method: 'POST' });
    return resp.json();
  },

  getAll: async (params) => {
    const qs = buildQueryString(params);
    const resp = await request(`api/v1/all?${qs}`);
    return resp.json();
  },

  getPanchanga: async (params) => {
    const qs = buildQueryString(params);
    const resp = await request(`api/v1/panchanga?${qs}`);
    return resp.json();
  },

  getHora: async (params) => {
    const qs = buildQueryString(params);
    const resp = await request(`api/v1/hora?${qs}`);
    return resp.json();
  },

  getDay: async (params) => {
    const qs = buildQueryString(params);
    const resp = await request(`api/v1/day?${qs}`);
    return resp.json();
  },

  getMuhurta: async (params) => {
    const qs = buildQueryString(params);
    const resp = await request(`api/v1/muhurta?${qs}`);
    return resp.json();
  },

  getDasha: async (params) => {
    const qs = buildQueryString(params);
    const resp = await request(`api/v1/dasha?${qs}`);
    return resp.json();
  },

  getBirthDasha: async (params) => {
    const qs = buildQueryString(params);
    const resp = await request(`api/v1/dasha/birth?${qs}`);
    return resp.json();
  },

  getKundali: async (params) => {
    const qs = buildQueryString(params);
    const resp = await request(`api/v1/kundali?${qs}`);
    return resp.json();
  },

  getBirthKundali: async (params) => {
    const qs = buildQueryString(params);
    const resp = await request(`api/v1/kundali/birth?${qs}`);
    return resp.json();
  },

  getKundaliSvg: async (params) => {
    const qs = buildQueryString(params);
    const resp = await request(`api/v1/kundali/svg?${qs}`);
    return resp.text();
  },

  getBirthKundaliSvg: async (params) => {
    const qs = buildQueryString(params);
    const resp = await request(`api/v1/kundali/birth/svg?${qs}`);
    return resp.text();
  },

  getLocations: async () => {
    const resp = await request('api/v1/locations');
    return resp.json();
  },

  addLocation: async (locationData) => {
    const resp = await request('api/v1/locations', {
      method: 'POST',
      body: locationData
    });
    return resp.json();
  },

  deleteLocation: async (name) => {
    const resp = await request(`api/v1/locations/${encodeURIComponent(name)}`, {
      method: 'DELETE'
    });
    return resp.json();
  },

  matchMaking: async (requestBody) => {
    const resp = await request('api/v1/matchmaking', {
      method: 'POST',
      body: requestBody
    });
    return resp.json();
  }
};

function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== null && value !== undefined && value !== '') {
      searchParams.append(key, value);
    }
  }
  return searchParams.toString();
}
