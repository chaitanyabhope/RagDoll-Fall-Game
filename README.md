# Ragdoll Fall Challenge

**Fall hard. Score big. Laugh loud!**

A colorful, physics-based arcade game built with **Matter.js**, **HTML5 Canvas 2D**, **Web Audio API**, **React**, and **Vite**. No backend, no database, no logins, and no external API keys required — ready to host directly on **GitHub Pages**.

## Features

- **Jointed Matter.js Ragdoll Physics**: 10-body ragdoll (head, torso, upper/lower arms, upper/lower legs) with self-collision filtering, joint damping, facial expressions, and dizzy stars.
- **Interactive Slingshot Launcher**: Drag back and release with mouse or touch to aim direction and launch power, complete with a dotted trajectory arc and power meter (or press `Space`).
- **23 Obstacle & Prop Types**: Platforms, angled ramps, bumpers, rotating bars, moving platforms, falling bridges, pillars, spikes, springboards, trampolines, bouncy balls, giant rotating wheels, pendulums, swinging hammers, push blocks, TNT explosive barrels with chain reactions, giant rubber ducks, boxing gloves, banana peels, wind fans, bowling balls, and inflatables.
- **10 Distinct Playable Levels**: Progress from *The First Fall* to *Ultimate Fall*, unlocking each stage and earning 1–3 stars.
- **Scoring, Combos & Funny Ratings**: Earn points for distance, bounces, hard impacts, close calls, full 360° spins, and level completion with up to a `x4` combo multiplier and ratings from *Rookie Faller* to *Legendary Ragdoll*.
- **5 Unlockable Ragdoll Skins**: Classic Dummy, Ninja Dummy, Robot Dummy, Alien Dummy, and Banana Dummy — each rendered with unique details and expressions.
- **In-Game Shop & Cosmetics**: Spend earned coins on skins, speed trails, and cartoon impact bursts.
- **Procedural Web Audio Music & SFX**: Synthesized bouncy menu music, arcade gameplay music, impact sounds scaled to hit strength, springs, duck squeaks, explosions, and coin chimes.
- **Offline Local Save**: All scores, coins, unlocked levels, skins, cosmetics, and settings persist in `localStorage`.
- **Responsive Desktop & Mobile Controls**: Supports mouse, touch, keyboard shortcuts (`Space`, `Esc`/`P`, `R`, `M`), and graphics quality tiers (`Low`, `Medium`, `High`).

## Technology Stack

- HTML5 Canvas 2D & SVG
- Matter.js (bundled locally)
- TypeScript + React 19 + Tailwind CSS v4
- Web Audio API (original procedural audio)
- Vite (configured with `base: './'` for GitHub Pages)

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Unit Tests

```bash
npx --yes tsx --test src/game/rules.test.ts
```

## Production Build

```bash
npm run build
npm run preview
```

The static production site is generated in the `dist/` directory.

## Deploying to GitHub Pages

1. Create a new repository on GitHub (for example, `ragdoll-fall-challenge`).
2. Upload or push this entire project to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Ragdoll Fall Challenge"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. On GitHub, open **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **GitHub Actions**.
5. The included workflow (`.github/workflows/deploy.yml`) automatically builds `dist/` and deploys it to GitHub Pages on every push to `main`.
6. Once finished, your game will be live at `https://<your-username>.github.io/<your-repo>/`.

## Updating the Game

Push any changes to the `main` branch — GitHub Actions will rebuild and republish automatically.

## Troubleshooting

- **Blank page on GitHub Pages**: Verify **Settings → Pages → Source** is set to **GitHub Actions** and that `vite.config.ts` retains `base: './'`.
- **No sound**: Browsers require a user click or tap before playing Web Audio. Check both the in-game Sound/Music toggles and your device volume.
- **Slow performance on older phones**: Open **Settings → Graphics Quality** and switch to **Low** or turn off Particle Effects.

## License

MIT — see [LICENSE](./LICENSE).
