# 🐍 Snake Game

A classic Snake game built with plain HTML5 Canvas, CSS, and vanilla JavaScript — no frameworks, no build step. Fully responsive with keyboard, swipe, and on-screen D-pad controls.

## Features

- Smooth canvas-based rendering with a dark theme
- Keyboard controls (Arrow keys or WASD), Space to pause
- Touch/swipe controls + on-screen D-pad for mobile
- Adjustable speed (Slow / Normal / Fast / Insane)
- Local high-score saved in `localStorage`
- Pause / Resume / Restart
- Zero dependencies, zero build step

## Project structure

```
snake-game/
├── index.html      # Markup
├── style.css        # Styling
├── script.js         # Game logic
├── vercel.json       # Vercel deployment config
├── package.json       # Project metadata
└── README.md
```

## Run locally

Just open `index.html` in your browser — no build needed.

Or serve it locally:

```bash
npx serve .
```

Then visit the printed local URL (usually `http://localhost:3000`).

## Deploy to Vercel

### Option 1: Vercel CLI (fastest)

```bash
npm install -g vercel
cd snake-game
vercel
```

Follow the prompts (accept defaults — it's a static site, so no build command or output directory overrides are needed). Run `vercel --prod` to push to production.

### Option 2: Vercel Dashboard

1. Push this folder to a GitHub/GitLab/Bitbucket repo.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Framework Preset: choose **"Other"** (it's static — Vercel auto-detects this fine).
4. Leave Build Command and Output Directory blank/default.
5. Click **Deploy**.

That's it — Vercel serves `index.html` directly since this is a static site with no build process.

## How to play

- **Move:** Arrow keys or WASD (desktop), swipe or D-pad (mobile)
- **Pause/Resume:** Spacebar or the Pause button
- **Goal:** Eat the red food to grow and score points. Avoid hitting the walls or yourself!

Enjoy! 🎮
