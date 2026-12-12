export function registerGameEvents(io, socket) {
  socket.on('game:score', (payload = {}) => {
    console.log('[socket] game:score', { socketId: socket.id, payload });
    // Placeholder: validate player/room, update score, broadcast score update.
  });

  socket.on('game:finish', (payload = {}) => {
    console.log('[socket] game:finish', { socketId: socket.id, payload });
    // Placeholder: compute winner, persist/emit results, transition room state.
  });
}
