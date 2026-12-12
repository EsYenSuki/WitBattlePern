export function registerRoomEvents(io, socket) {
  socket.on('room:create', (payload = {}) => {
    console.log('[socket] room:create', { socketId: socket.id, payload });
    // Placeholder: create room in a service, join socket to room, emit room state.
  });

  socket.on('room:join', (payload = {}) => {
    console.log('[socket] room:join', { socketId: socket.id, payload });
    // Placeholder: validate room, add player, join socket.io room, broadcast update.
    if (payload.roomId) {
      socket.join(payload.roomId);
      console.log(`[socket] ${socket.id} joined socket room ${payload.roomId} (placeholder)`);
    }
  });

  socket.on('room:leave', (payload = {}) => {
    console.log('[socket] room:leave', { socketId: socket.id, payload });
    // Placeholder: remove player from room, notify others, cleanup empty room.
    if (payload.roomId) {
      socket.leave(payload.roomId);
      console.log(`[socket] ${socket.id} left socket room ${payload.roomId} (placeholder)`);
    }
  });

  socket.on('room:ready', (payload = {}) => {
    console.log('[socket] room:ready', { socketId: socket.id, payload });
    // Placeholder: mark player ready and broadcast lobby state.
  });

  socket.on('room:start', (payload = {}) => {
    console.log('[socket] room:start', { socketId: socket.id, payload });
    // Placeholder: verify both players ready, set room state, emit start event.
  });
}
