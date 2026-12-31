import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const socket = io(SOCKET_URL, {
  withCredentials: true,
  autoConnect: false,
  transports: ['websocket', 'polling'],
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 1000,
});

socket.on('connect_error', (err) => {
  if (import.meta.env.DEV) {
    console.debug('[socket] connection error:', err?.message || err);
  }
});

export function connectSocket() {
  if (!socket.connected && !socket.active) {
    socket.connect();
  }
}

export function disconnectSocket() {
  if (socket.connected || socket.active) {
    socket.disconnect();
  }
}
