# Predictive Engine — Participant Phone App

A mobile-first web interface for the **Coding Club** first-year event where
teams *become* a neural network / ensemble model. Each team gets one phone;
this app is what they see on it.

Rounds 1–5 are training rounds. R6 (not yet in the deck) is the test round.

## Stack

- Vite + React 18 + TypeScript
- Plain CSS (Notability-style paper aesthetic, no Tailwind)
- Mock in-memory "backend" in [src/api/mockBackend.ts](src/api/mockBackend.ts) — swap for real fetch calls later

## Run

```powershell
npm install
npm run dev
```

Open the printed LAN URL on any phone in the same network.

## What the participant sees

- **Team select** — pick your team (mock-seeded with 20 teams; last-picked team is remembered per phone via `localStorage`)
- **Dashboard**:
  - Coding-club logo + team name + live rank badge in the header
  - "Position banner" that only appears for the top 3 (gold / silver / bronze)
  - Round label (R1…R5) with title & subtitle
  - Question index (Q1 / Q2)
  - Clue block (list, or audio/image placeholder)
  - 4 options (renders 3 when a question only has 3 in the source deck)
  - **Weight picker**: ×0.5 (low confidence) or ×1.5 (high confidence)
  - **Timer**: 2 minutes per question, auto-submits as timed-out at 0
  - **Powerup tray** (top 3 only, granted after R3):
    - 🛡 Insurance — next wrong answer costs 0 weight
    - ⚡ Amplify — next correct answer doubles the gain
    - 👁 Foresight — see the room-wide vote split (UI stub — needs host data)
  - Toast feedback after every submit
- **Mic Moment** — full-screen intermediate slide, no phone input required
- **Finished** — final weight + correct/total summary

## Where to plug the real backend in

All I/O is funnelled through [src/api/mockBackend.ts](src/api/mockBackend.ts) —
`listTeams`, `getTeam`, `submitAnswer`, `armPowerup`, `acknowledgeMicMoment`.
Replace the bodies with `fetch()` calls; the components don't need to change.

## Data source

All rounds & questions live in [src/data/gameData.ts](src/data/gameData.ts).
Edit that file to change wording, add rounds, or change the correct answer.

## Aesthetic

- Paper background with ruled notebook lines
- Kalam handwritten headings, Nunito for body
- Highlighter tags for round labels (rotated slightly for that hand-drawn feel)
- Soft cream cards with warm shadows — no dark-mode / no cyberpunk chrome
