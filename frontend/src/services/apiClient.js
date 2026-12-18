const API_BASE = process.env.API_BASE_URL || 'http://localhost:8080';

function forwardedHeaders(forwarded) {
  if (!forwarded) return {};
  const headers = {};
  if (forwarded.host) headers['X-Forwarded-Host'] = forwarded.host;
  if (forwarded.proto) headers['X-Forwarded-Proto'] = forwarded.proto;
  return headers;
}

async function handleResponse(res) {
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }
  // 204 No Content has no body
  if (res.status === 204) return undefined;
  return res.json();
}

const api = {
  shorten(request, forwarded) {
    return fetch(`${API_BASE}/shorten`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...forwardedHeaders(forwarded) },
      body: JSON.stringify(request),
    }).then(handleResponse);
  },

  listAll(forwarded) {
    return fetch(`${API_BASE}/urls`, {
      headers: forwardedHeaders(forwarded),
    }).then(handleResponse);
  },

  delete(alias) {
    return fetch(`${API_BASE}/${encodeURIComponent(alias)}`, {
      method: 'DELETE',
    }).then(handleResponse);
  },

  /**
   * Looks up where an alias redirects to without following the redirect.
   * Returns { status, url } or null if the alias does not exist.
   */
  async resolve(alias) {
    const res = await fetch(`${API_BASE}/${encodeURIComponent(alias)}`, { redirect: 'manual' });
    if (res.status === 404) return null;
    const url = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && url) {
      return { status: res.status, url };
    }
    throw new Error(`Unexpected response resolving alias (${res.status})`);
  },
};

module.exports = { api, API_BASE };
