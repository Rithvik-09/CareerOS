const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Performs a JSON REST call and normalizes HTTP/network failures.
 */
async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const message = data?.error || data?.message || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.payload = data;
    throw error;
  }

  return data;
}

export function getHealth() {
  return requestJson('/api/health');
}

export function discoverCareers(payload) {
  return requestJson('/api/ai/discover', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function askCareerAgent(payload) {
  return requestJson('/api/ai/agent', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
