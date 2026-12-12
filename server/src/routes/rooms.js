import { Router } from 'express';

const router = Router();

// Placeholder in-memory shape reference only (no real room management implemented).
// Rooms would eventually be managed by a service in server/src/services.

router.get('/', (_req, res) => {
  console.log('[http] GET /api/rooms - placeholder');
  res.json({
    rooms: [],
    message: 'Placeholder: room listing not implemented yet.',
  });
});

router.get('/:id', (req, res) => {
  const { id } = req.params;
  console.log(`[http] GET /api/rooms/${id} - placeholder`);
  res.json({
    room: null,
    id,
    message: 'Placeholder: room lookup not implemented yet.',
  });
});

router.post('/', (req, res) => {
  const { name, durationMinutes, hostDisplayName } = req.body || {};
  console.log('[http] POST /api/rooms - placeholder', { name, durationMinutes, hostDisplayName });

  // Placeholder response to show intended shape.
  res.status(201).json({
    room: {
      id: 'room-placeholder-id',
      name: name || 'Untitled Room',
      durationMinutes: durationMinutes ?? null,
      hostDisplayName: hostDisplayName || null,
      players: [],
      status: 'lobby',
    },
    message: 'Placeholder: room creation not implemented yet.',
  });
});

export default router;
