/**
 * WebRTC signaling preparation.
 *
 * These handlers only log and forward messages between players in the same room.
 * No SDP validation/negotiation or ICE processing is implemented.
 */

function forwardToRoomOrTarget(io, socket, eventName, payload = {}) {
  const { roomId, targetSocketId } = payload;

  if (targetSocketId) {
    io.to(targetSocketId).emit(eventName, {
      ...payload,
      fromSocketId: socket.id,
    });
    console.log(`[webrtc] forwarded ${eventName} from ${socket.id} to socket ${targetSocketId}`);
    return;
  }

  if (roomId) {
    socket.to(roomId).emit(eventName, {
      ...payload,
      fromSocketId: socket.id,
    });
    console.log(`[webrtc] forwarded ${eventName} from ${socket.id} to room ${roomId}`);
    return;
  }

  console.log(`[webrtc] ${eventName} received but no roomId/targetSocketId provided`, {
    socketId: socket.id,
    payload,
  });
}

export function registerWebRTCSignalingEvents(io, socket) {
  socket.on('webrtc:offer', (payload = {}) => {
    console.log('[webrtc] webrtc:offer received', { socketId: socket.id, payload });
    // Placeholder: forward offer to the other player in the room.
    forwardToRoomOrTarget(io, socket, 'webrtc:offer', payload);
  });

  socket.on('webrtc:answer', (payload = {}) => {
    console.log('[webrtc] webrtc:answer received', { socketId: socket.id, payload });
    // Placeholder: forward answer to the other player in the room.
    forwardToRoomOrTarget(io, socket, 'webrtc:answer', payload);
  });

  socket.on('webrtc:ice', (payload = {}) => {
    console.log('[webrtc] webrtc:ice received', { socketId: socket.id, payload });
    // Placeholder: forward ICE candidate to the other player in the room.
    forwardToRoomOrTarget(io, socket, 'webrtc:ice', payload);
  });
}
