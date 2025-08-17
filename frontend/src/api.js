// This logic automatically switches the API URL based on the environment.
// In production (on Vercel), it uses a relative path '/api'.
// In local development, it uses the full localhost URL.
const API_BASE_URL = import.meta.env.PROD
  ? '/api'
  : 'http://localhost:4000/api';

/**
 * Generates the Authorization header if a token is available.
 * @returns {object} The Authorization header or an empty object.
 */
export const authHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

/**
 * A wrapper for the fetch API to handle JSON, headers, and errors.
 * @param {string} path - The API endpoint path (e.g., '/projects').
 * @param {object} options - Standard fetch options (method, body, etc.).
 * @returns {Promise<any>} The JSON response from the API.
 */
export async function api(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeader(),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const errorBody = await res.json();
    throw new Error(errorBody.message || 'An unknown API error occurred');
  }

  return res.json();
}