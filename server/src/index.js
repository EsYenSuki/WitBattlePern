import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';
import roomsRouter from './routes/rooms.js';
import { registerSocketHandlers } from './socket/index.js';

const PORT = process.env.PORT || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const app = express();

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'push-battle-server' });
});

app.use('/api/rooms', roomsRouter);

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST'],
  },
  // WebSocket transport enabled (Socket.IO will also allow polling fallback by default unless restricted;
  // transports includes websocket to satisfy the skeleton requirement).
  transports: ['websocket', 'polling'],
});

registerSocketHandlers(io);

httpServer.listen(PORT, () => {
  console.log(`[server] Push Battle server listening on http://localhost:${PORT}`);
});
