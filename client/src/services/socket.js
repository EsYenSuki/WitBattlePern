import { io } from 'socket.io-client';

// Dedicated Socket.IO client service (skeleton).
// Uses Vite proxy in dev, so default same-origin connection works.
let socket = null;

export function connect(options = {}) {
  if (socket?.connected) {
    console.log('[socket] already connected:', socket.id);
    return socket;
  }

  socket = io({
    autoConnect: true,
    transports: ['websocket'],
    ...options,
  });

  socket.on('connect', () => {
    console.log('[socket] connected:', socket?.id);
  });

  socket.on('disconnect', (reason) => {
    console.log('[socket] disconnected:', reason);
  });

  socket.on('connect_error', (error) => {
    console.log('[socket] connect_error:', error.message);
  });

  return socket;
}

export function disconnect() {
  if (!socket) {
    console.log('[socket] disconnect called but socket not initialized');
    return;
  }
  console.log('[socket] disconnecting...');
  socket.disconnect();
}

export function emit(eventName, payload) {
  if (!socket) {
    console.log('[socket] emit skipped (not connected):', eventName, payload);
    return;
  }
  console.log('[socket] emit:', eventName, payload);
  socket.emit(eventName, payload);
}

export function on(eventName, handler) {
  if (!socket) {
    console.log('[socket] on skipped (not connected):', eventName);
    return;
  }
  socket.on(eventName, handler);
}

export function off(eventName, handler) {
  if (!socket) {
    console.log('[socket] off skipped (not connected):', eventName);
    return;
  }
  socket.off(eventName, handler);
}

export function getSocket() {
  return socket;
}
