import { WORLD_WIDTH, type LevelDef } from '../game/GameConfig';

export const level01: LevelDef = {
  id: 1,
  name: 'The First Fall',
  subtitle: 'Warm up your joints with gentle ramps and bouncy bumpers.',
  difficulty: 'Easy',
  worldWidth: WORLD_WIDTH,
  worldHeight: 2650,
  spawnX: 220,
  spawnY: 165,
  finishY: 2450,
  finishX: 450,
  finishWidth: 560,
  skyTop: '#0f172a',
  skyMid: '#1e1b4b',
  skyBottom: '#0e7490',
  accentColor: '#22d3ee',
  targetScores: [500, 1200, 2100],
  coinReward: 90,
  obstacles: [
    // Launch pad
    { type: 'platform', x: 220, y: 240, width: 220, height: 28, color: '#38bdf8' },
    // First welcoming ramp
    { type: 'ramp', x: 470, y: 470, width: 320, height: 28, angle: 0.28, color: '#f97316' },
    // Simple bumpers
    { type: 'bumper', x: 640, y: 690, radius: 36, color: '#f43f5e' },
    { type: 'bumper', x: 300, y: 800, radius: 38, color: '#facc15' },
    { type: 'bumper', x: 500, y: 920, radius: 34, color: '#a855f7' },
    // Bouncy middle ramp
    { type: 'ramp', x: 280, y: 1120, width: 300, height: 28, angle: 0.24, color: '#22d3ee' },
    { type: 'rubber_duck', x: 640, y: 1150, radius: 38 },
    // Springboard to launch player sideways/up
    { type: 'springboard', x: 490, y: 1380, width: 150, height: 28, angle: -0.08, power: 19 },
    // Fun inflatable + banana peel
    { type: 'inflatable', x: 230, y: 1580, radius: 46, color: '#fb7185' },
    { type: 'banana_peel', x: 620, y: 1680, width: 64, height: 26 },
    { type: 'platform', x: 630, y: 1710, width: 230, height: 26, angle: -0.18, color: '#facc15' },
    // Final bumper trio before finish
    { type: 'bumper', x: 340, y: 1950, radius: 36, color: '#22d3ee' },
    { type: 'bumper', x: 580, y: 2040, radius: 36, color: '#fb7185' },
    { type: 'trampoline', x: 450, y: 2220, width: 170, height: 26, power: 15 },
    { type: 'bouncy_ball', x: 250, y: 2180, radius: 28, color: '#facc15' },
  ],
  coins: [
    { x: 360, y: 340 },
    { x: 460, y: 390 },
    { x: 560, y: 560 },
    { x: 410, y: 760 },
    { x: 560, y: 840 },
    { x: 380, y: 1030 },
    { x: 600, y: 1080 },
    { x: 490, y: 1290 },
    { x: 350, y: 1500 },
    { x: 610, y: 1610 },
    { x: 450, y: 1850 },
    { x: 450, y: 2130 },
  ],
};
