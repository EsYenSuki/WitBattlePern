# Push Battle (Witpern)

[Thai Version (ภาษาไทย)](./README.th.md)

Push Battle is a **1v1 push-up battle web app**.

Two players can create or join a room and compete in real time. Each player uses their camera, and the app uses **AI pose detection** (MediaPipe + a Tiny MLP model) to recognize push-up movement and count reps automatically. During a match, players can see live scores and time, watch their opponent through real-time video, and view the final winner when the match ends.


---

## What works now

### Works
- Basic React app navigation (simple page switching)
- English/Thai toggle button
- Competition page camera start
- Pose landmark detection (MediaPipe Pose)
- Tiny MLP push-up down-probability
- Push-up counter (automatic)
- Skeleton overlay on top of camera video
- Basic backend skeleton (Express routes + Socket.IO event handlers with logs)

### Not implemented yet (placeholders)
- Real room creation/joining
- Real multiplayer sync
- Real WebRTC video call between two players
- Score sync between players
- Login/auth
- Database
- Final game rules/timer flow

---

## Tech stack

- **Frontend:** React + Vite (JavaScript)
- **Backend:** Node.js + Express
- **Realtime (prepared):** Socket.IO
- **Video call (prepared):** WebRTC signaling placeholders
- **Pose detection:** MediaPipe Pose (loaded from CDN in browser)
- **Push-up classifier:** Tiny MLP model (`client/src/services/mlpModel.json`)

No UI framework, no database.

---

## Project structure

```text
.
├── client/                      # React frontend (Vite)
│   ├── src/
│   │   ├── pages/               # App pages (Home, Lobby, Competition, etc.)
│   │   ├── hooks/               # React hooks (camera + pose + counter logic)
│   │   ├── services/            # Small logic modules (socket, MLP, heuristics/utils)
│   │   ├── i18n.js              # English/Thai text
│   │   ├── App.jsx              # Simple page navigation + language toggle
│   │   └── main.jsx
│   └── vite.config.js
├── server/                      # Express + Socket.IO backend skeleton
│   └── src/
│       ├── routes/              # HTTP API routes (placeholders)
│       ├── socket/              # Socket.IO event handlers (placeholders)
│       ├── webrtc/              # WebRTC signaling handlers (placeholders)
│       └── index.js
├── README.md
├── CONTRIBUTING.md
└── agent.md
```

---

## How to run (local development)

### 1) Install Node.js
Use a recent Node.js version (Node 18+ is recommended).

### 2) Install dependencies

From the project root:

```bash
npm run install:all
```

This installs root dependencies and client dependencies.

### 3) Start frontend + backend

```bash
npm run dev
```

This starts:
- Frontend (Vite): `http://localhost:5173`
- Backend (Express): `http://localhost:3000`

Open the frontend URL in your browser.

---

## How to use the demo

1. Open `http://localhost:5173`
2. Click the language button if you want Thai (`ไทย`) or English.
3. Go to **Competition** page.
4. Allow camera access when the browser asks.
5. Wait for the pose model to load.
6. Get into push-up position where the camera can see your body.
7. Do push-ups. The app will:
   - draw skeleton points/lines on the video
   - show "down probability" (Tiny MLP)
   - increase the push-up count automatically

### If camera/model does not work
- Make sure you are on `http://localhost:5173` (or HTTPS). Camera needs a secure context.
- Allow camera permission in the browser.
- Close other apps using the camera.
- Check internet connection (MediaPipe pose files are loaded from CDN).
- Open browser DevTools Console for error messages.

---

## Important files for the push-up counter

If you want to improve the push-up detection, start here:

- `client/src/pages/Competition.jsx`
  - UI for competition page (video, canvas overlay, counter, probability bar)
- `client/src/hooks/usePushupDetector.js`
  - camera start/stop
  - MediaPipe Pose loading
  - frame loop
  - Tiny MLP probability -> rep counting
  - status messages
- `client/src/services/mlpClassifier.js`
  - feature extraction + Tiny MLP prediction code
- `client/src/services/mlpModel.json`
  - trained Tiny MLP model data
- `client/src/services/pushupHeuristic.js`
  - pose geometry helpers / pose validity checks / skeleton drawing

---

## Contributing

We welcome contributions, especially small improvements.

- Read [`CONTRIBUTING.md`](./CONTRIBUTING.md) for a simple human-friendly guide.
- Read [`agent.md`](./agent.md) if you are using an AI coding agent (or if you are an AI agent).

Good beginner tasks:
- improve UI text
- fix bugs in push-up counting
- improve status messages
- clean up code
- add small features to room/lobby pages
- improve documentation

---

## Notes

- This is a learning/project prototype, not a production app.
- The UI is intentionally simple.
- The name in code may appear as `Push Battle` and the UI title may show `Witpern Battle` while the project is being developed.
