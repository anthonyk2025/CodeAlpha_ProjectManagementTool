import { io } from 'socket.io-client';

// This logic automatically switches the Socket.IO server URL.
// In production (on Vercel), it connects to the same domain the site is on.
// In local development, it connects to the backend server directly.
const SOCKET_URL = import.meta.env.PROD
  ? window.location.origin
  : 'http://localhost:4000';

/**
 * Creates and returns a configured Socket.IO client instance.
 * @param {string} token - The user's JWT for authentication.
 * @returns {import('socket.io-client').Socket} The Socket.IO instance.
 */
export const createSocket = (token) => {
  return io(SOCKET_URL, {
    auth: { token },
  });
};