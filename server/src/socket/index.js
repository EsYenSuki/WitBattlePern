import { registerRoomEvents } from './roomEvents.js';
import { registerGameEvents } from './gameEvents.js';
import { registerWebRTCSignalingEvents } from '../webrtc/signaling.js';

export function registerSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`[socket] connected: ${socket.id}`);

    // Register event modules. Each module only logs/forwards placeholders for now.
    registerRoomEvents(io, socket);
    registerGameEvents(io, socket);
    registerWebRTCSignalingEvents(io, socket);

    socket.on('disconnect', (reason) => {
      console.log(`[socket] disconnected: ${socket.id} (${reason})`);
    });
  });
}
