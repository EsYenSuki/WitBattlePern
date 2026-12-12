# Contributing to Push Battle

[Thai Version (ภาษาไทย)](./CONTRIBUTING.th.md)

Thanks for helping with this project!

This guide is written for humans first (including beginners), and also includes a section for using AI tools safely.

---

## Goal of this project

We want to build a simple 1v1 push-up battle web app.

The project should stay:
- easy to understand
- easy to run locally
- easy to change step by step

Please avoid making it too complex too fast.

---

## Before you start

### Basic setup

1. Install Node.js (Node 18+ recommended)
2. Install dependencies:
   ```bash
   npm run install:all
   ```
3. Run the app:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:5173`

### Good first files to read

- `README.md` (project overview)
- `client/src/App.jsx` (page navigation + language toggle)
- `client/src/pages/Competition.jsx` (main working demo page)
- `client/src/hooks/usePushupDetector.js` (camera + pose + counting logic)
- `server/src/index.js` (backend server)

---

## Ways to contribute

You can help even if you are not an expert.

### Easy contributions
- Fix typos in text
- Improve README/CONTRIBUTING docs
- Improve English/Thai wording
- Make status messages clearer
- Small bug fixes

### Medium contributions
- Improve push-up counting accuracy
- Improve Competition page UI (keep it simple)
- Connect Home/Create/Join/Lobby pages to backend placeholder APIs
- Improve Socket.IO event flow (still skeleton is okay)

### Harder contributions
- Real room state management
- Real-time multiplayer sync
- WebRTC video connection between two players
- Match timer / scoring rules

If you are not sure, start small.

---

## Simple workflow (recommended)

1. **Pick one small task**
   - Example: "Fix Thai text on Competition page"
2. **Run the project locally**
3. **Make one change at a time**
4. **Test it**
5. **Write down what you changed**

If you use Git:
- create a branch
- make a clear commit message
- open a pull request / share patch

Example commit messages:
- `fix: improve thai status text on competition page`
- `docs: add beginner setup steps`
- `feat: connect create room button to api`

---

## Coding style (keep it simple)

Please follow the current project style:

- JavaScript (ES Modules)
- React function components
- Simple code is better than clever code
- Avoid adding big libraries unless really needed
- No UI framework/CSS framework unless the team agrees
- Keep files small and readable when possible

### Good habits
- Use clear names (`count`, `status`, `roomId`)
- Add comments only when logic is not obvious
- Do not break existing pages while changing one page
- Keep English/Thai support working if you change UI text

---

## Manual testing checklist

Before sharing your change, test what you touched.

### If you changed UI text/pages
- App starts with `npm run dev`
- Page opens without blank screen
- Buttons still work
- English/Thai toggle still works

### If you changed Competition page / push-up detection
- Camera permission prompt appears
- Video shows up
- Skeleton appears when body is visible
- Counter changes when doing push-ups
- Status text makes sense
- No endless "stuck" state without explanation

### If you changed backend/socket code
- Server starts without crash
- Existing routes still respond
- Socket events still log/connect

---

## How to use AI to contribute (beginner-friendly)

AI can help a lot, but you should still check the result.

### Best way to ask AI

Give the AI:
1. **Goal** (what you want)
2. **Files to look at**
3. **Limits** (what not to change)
4. **How to test**

### Example prompt (good)

```text
I want to improve the Thai text on the Competition page.

Please read:
- client/src/pages/Competition.jsx
- client/src/i18n.js

Rules:
- Do not remove the English/Thai toggle
- Keep code simple
- Do not add new libraries

After changes, tell me which files changed and how to test.
```

### Example prompt (too vague)

```text
Fix my app.
```

This is not good because the AI does not know the goal.

### Safe AI workflow

1. Ask AI to **explain the problem first**
2. Ask AI to **change only one small thing**
3. Run the app and test
4. If it works, ask for the next small change

### Ask AI to help with testing

Example:

```text
I changed client/src/hooks/usePushupDetector.js.
Give me a short manual test checklist for the Competition page.
```

### What NOT to do with AI

- Do not paste secrets (API keys, passwords)
- Do not accept huge changes you do not understand
- Do not let AI rewrite the whole project for a small bug
- Do not skip testing

---

## If you are using an AI coding agent

Please also read `agent.md`.

That file gives project-specific instructions so the AI makes safer, smaller, and more useful changes.

---

## Need help?

When asking for help (from a friend or AI), include:
- what you tried
- what you expected
- what actually happened
- error message (copy/paste)
- screenshot (if useful)

This makes debugging much faster.
