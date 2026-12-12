# Agent Guide (for AI coding agents)

This file gives project-specific instructions for AI coding agents working on **Push Battle (Witpern)**.

If you are a human using an AI tool, you do not need to read this. See [`CONTRIBUTING.md`](./CONTRIBUTING.md) instead.

---

## What this project is

Push Battle is a **1v1 push-up battle web app**. Two players use their cameras; the app uses **AI pose detection** (MediaPipe Pose + a tiny MLP model) to count push-up reps automatically. It is a learning prototype, not a production app.

Read [`README.md`](./README.md) for the full overview before making changes.

---

## Tech stack

- **Frontend:** React + Vite (JavaScript, ES Modules)
- **Backend:** Node.js + Express + Socket.IO
- **Pose detection:** MediaPipe Pose (loaded from CDN in the browser)
- **Push-up classifier:** Tiny MLP model (`client/src/services/mlpModel.json`)

No auth.

---

## How to run locally

```bash
npm run install:all   # installs root + client dependencies
npm run dev           # frontend (5173) + backend (3000)
```

Open `http://localhost:5173`. Camera requires a secure context, so use `localhost` or HTTPS.

---

## Project structure (key files)

```text
client/src/
├── App.jsx                     # page navigation + language toggle
├── i18n.js                     # English/Thai text (keys -> strings)
├── pages/                      # Home, FindRoom, CreateRoom, Lobby, Competition, Results
├── hooks/
│   └── usePushupDetector.js    # camera + MediaPipe + MLP + rep counting (the complex part)
└── services/
    ├── mlpClassifier.js        # feature extraction + MLP prediction
    ├── mlpModel.json           # trained model data
    ├── pushupHeuristic.js      # pose geometry, validity checks, skeleton drawing
    └── socket.js               # socket client (placeholder)

server/src/
├── index.js                    # Express + Socket.IO setup
├── routes/rooms.js             # HTTP API (placeholders)
├── socket/                     # Socket.IO event handlers (placeholders)
└── webrtc/signaling.js         # WebRTC signaling (placeholder)
```

---

## Work scopes

Contributors work on one of two scopes. Identify which scope a task belongs to and follow the matching guidance. If a task spans both, split it into a frontend step and a backend step.

### Frontend scope

The frontend is the React app in `client/`. It owns everything the player sees and the on-device push-up detection pipeline.

Typical frontend tasks:
- Page UI and navigation (`client/src/pages/`, `App.jsx`)
- English/Thai text (`client/src/i18n.js`)
- Camera, MediaPipe Pose, and the rep-counting state machine (`client/src/hooks/usePushupDetector.js`)
- MLP feature extraction and prediction (`client/src/services/mlpClassifier.js`, `mlpModel.json`)
- Pose geometry and skeleton drawing (`client/src/services/pushupHeuristic.js`)
- Socket client wiring (`client/src/services/socket.js`)

Frontend rules:
- Every user-facing string needs **both English and Thai** entries in `client/src/i18n.js`. The app supports two languages via the `getText(lang, key)` helper and the `t(key)` wrapper in `App.jsx`.
- When you add or change UI text:
  1. Add the key under both `en` and `th` in `client/src/i18n.js`.
  2. Use the translation key in JSX via `t('yourKey')`, not a raw string.
  3. Never hard-code English text in a component.
- Status messages in `usePushupDetector.js` use a `statusKey` pattern (`{ key: 'statusXxx' }` or `{ text: '...' }`). Follow that pattern for new detector statuses.
- Keep the detector's thresholds and state machine intact unless the task is specifically about detection accuracy.

### Backend scope

The backend is the Node + Express + Socket.IO server in `server/`. It owns HTTP routes, real-time events, room/match state, and WebRTC signaling.

Typical backend tasks:
- HTTP routes (`server/src/routes/`)
- Socket.IO events (`server/src/socket/`)
- WebRTC signaling (`server/src/webrtc/`)
- Room/match state management (`server/src/services/`)

Backend rules:
- Routes and handlers follow a placeholder pattern: they log the request and return a shaped response. The response shape is the intended API contract — keep it stable unless you are intentionally changing the contract.
- Replace a placeholder with a real implementation when you build that feature, one route or handler at a time.
- New HTTP routes go in `server/src/routes/`; new socket events go in `server/src/socket/`.

---

## Coding rules

### Follow the existing style
- **JavaScript only** (no TypeScript).
- **ES Modules** (`import`/`export`, `"type": "module"`).
- **React function components** with hooks.
- Keep code **simple and readable**. Simple beats clever.
- Do not add big libraries unless really needed. Ask first.
- No UI/CSS framework unless the team agrees.
- Keep files small when possible.

### Names and comments
- Use clear names (`count`, `status`, `roomId`, `lang`).
- Add comments only when the logic is not obvious.
- Keep the existing `console.log('[namespace] ...')` logging style.

---

## The push-up detector (handle with care)

`client/src/hooks/usePushupDetector.js` is the most complex file. It manages:
- camera start/stop
- MediaPipe Pose loading (from CDN)
- the frame loop
- MLP feature extraction + prediction
- rep counting state machine (down/up thresholds, hold time, smoothing)

If you change detection logic:
- Read `client/src/services/pushupHeuristic.js` and `mlpClassifier.js` first.
- Keep the rep-counting state machine working. Small tweaks to thresholds (`ML_DOWN_THRESHOLD`, `ML_UP_THRESHOLD`, `HOLD_MS`, `MIN_REP_GAP_MS`, `SMOOTH_TAU_MS`) are okay; do not rewrite the whole flow for a small fix.
- Test on the Competition page (see checklist below).

---

## Constraints (do not do these)

- Do not add a database, auth, or login unless asked.
- Do not add a UI/CSS framework unless asked.
- Do not rewrite the whole project for a small bug.
- Do not break the English/Thai toggle or leave one language missing a key.
- Do not remove placeholder routes/events without replacing them with a real implementation or a clear note.
- Do not change the dev ports (`5173` frontend, `3000` backend) unless asked.
- Do not commit secrets (API keys, passwords).

---

## Make small changes

- Change **one thing at a time**.
- Prefer targeted edits over rewrites.
- Tell the user which files changed and how to test.
- If a task is large, break it into steps and confirm with the user before continuing.

## When the work is done

Once the edits are finished and you are confident the change works:

1. Summarize what changed (files + what they do).
2. Give a short manual test checklist for the contributor to verify.
3. **Ask the contributor if they want to commit and push.** Do not run git commands yet.

For example, say:

> Done. The changes are ready in the working tree but not committed.
> Want me to commit and push? If yes, I'll run:
> ```
> git add -A
> git commit -m "<type>: <short summary>"
> git push
> ```

Rules:
- Only run `git add`, `git commit`, or `git push` **after the contributor says yes**.
- Show the exact commit message and the commands you will run before executing them.
- If the contributor asks for changes, make them first and ask again when done.
- If the contributor says no, leave everything in the working tree and stop.

---

## Manual testing checklist

After your change, test what you touched.

### UI / page changes
- `npm run dev` starts without errors.
- Pages open (no blank screen).
- Buttons work.
- English/Thai toggle works, and all text shows in both languages.

### Competition page / push-up detection
- Camera permission prompt appears.
- Video shows up.
- Skeleton appears when a body is visible.
- Counter changes when doing push-ups.
- Status text makes sense in both languages.
- No stuck state without an explanation.

### Backend / socket changes
- Server starts without a crash.
- `GET /health` returns `{ status: 'ok' }`.
- Existing routes respond.
- Socket connection logs appear.

---

## Git and commit rules

### Do not commit or push on your own
- **Do not run `git commit`, `git push`, or any git write command unless the contributor explicitly asks you to.**
- Make your changes in the working tree and let the contributor review them first.
- If you think a commit is the right next step, ask instead of doing it.
- Never force-push, rebase, or rewrite history unless the contributor asks.
- Do not create branches, tags, or pull requests unless asked.

### Commit message format
Follow the existing **conventional commit** convention. Start with a type, then a short lowercase summary:

- `feat:` new feature or capability
- `fix:` bug fix
- `docs:` documentation only
- `refactor:` code change that neither fixes a bug nor adds a feature
- `style:` formatting, whitespace, naming (no logic change)
- `chore:` tooling, deps, config, scripts
- `test:` adding or fixing tests

Rules:
- Keep the subject line **short** (aim for ~50 characters).
- Use the **imperative mood** ("add", "fix", "connect"), not past tense ("added", "fixed").
- **Lowercase** the subject line, no period at the end.
- One commit = **one logical change**. Do not mix unrelated changes.
- Reference the file or area you touched when it helps ("competition page", "i18n", "rooms route").
- If the change needs explanation, add a blank line then a body. Keep the body short.

### Examples (good)
- `fix: improve thai status text on competition page`
- `docs: add beginner setup steps`
- `feat: connect create room button to api`
- `refactor: simplify rep counter threshold logic`
- `style: normalize indentation in usePushupDetector`
- `chore: bump socket.io dependency`

### Examples (bad)
- `updated stuff` — no type, vague
- `Fixed a bug.` — past tense, capitalized, period
- `feat: rewrite the whole app` — too big for one commit
- `wip` — not a real message
