import { WORLD_WIDTH, type LevelDef } from '../game/GameConfig';

export const level09: LevelDef = {
  id: 9,
  name: 'The Crazy Machine',
  subtitle: 'Interlocking gears, moving decks, gusts of wind, and swinging steel.',
  difficulty: 'Extreme',
  worldWidth: WORLD_WIDTH,
  worldHeight: 4300,
  spawnX: 450,
  spawnY: 165,
  finishY: 4080,
  finishX: 450,
  finishWidth: 440,
  skyTop: '#07131e',
  skyMid: '#1e293b',
  skyBottom: '#0f766e',
  accentColor: '#facc15',
  targetScores: [1800, 3200, 5000],
  coinReward: 270,
  obstacles: [
    { type: 'platform', x: 450, y: 240, width: 190, height: 26, color: '#facc15' },
    // Moving gear entry
    { type: 'wheel', x: 290, y: 560, radius: 110, speed: 0.036, color: '#f97316' },
    { type: 'moving_platform', x: 640, y: 640, width: 180, height: 24, moveX: 110, speed: 2.2, color: '#22d3ee' },
    // Wind into pendulum
    { type: 'fan', x: 110, y: 980, width: 64, height: 180, forceX: 0.013, forceY: -0.003, range: 640 },
    { type: 'pendulum', x: 450, y: 880, armLength: 230, radius: 38, speed: 2.5, swingArc: 1.05 },
    // Moving bridge gauntlet
    { type: 'moving_platform', x: 280, y: 1320, width: 180, height: 24, moveX: 160, speed: 2.3, phase: 0, color: '#a855f7' },
    { type: 'moving_platform', x: 620, y: 1520, width: 180, height: 24, moveX: 160, speed: 2.3, phase: Math.PI, color: '#fb7185' },
    { type: 'falling_platform', x: 450, y: 1740, width: 220, height: 24, color: '#facc15' },
    // Gear box + boxing gloves
    { type: 'wheel', x: 610, y: 2060, radius: 115, speed: -0.042, color: '#22d3ee' },
    { type: 'boxing_glove', x: 140, y: 2040, hitSide: 'right', speed: 2.6, range: 190 },
    { type: 'rotating_bar', x: 300, y: 2400, width: 240, height: 22, speed: 0.045, color: '#f43f5e' },
    { type: 'rotating_bar', x: 600, y: 2480, width: 240, height: 22, speed: -0.045, color: '#f43f5e' },
    // Vertical spring + updraft lift loop
    { type: 'springboard', x: 450, y: 2760, width: 170, height: 26, power: 21 },
    { type: 'fan', x: 790, y: 2920, width: 64, height: 190, forceX: -0.013, forceY: -0.002, range: 640 },
    { type: 'hammer', x: 450, y: 2960, armLength: 210, speed: 2.4, swingArc: 1.0, phase: 0.6 },
    // Finale crunch
    { type: 'barrel', x: 260, y: 3340 },
    { type: 'barrel', x: 640, y: 3340 },
    { type: 'wheel', x: 450, y: 3560, radius: 120, speed: 0.038, color: '#facc15' },
    { type: 'moving_platform', x: 450, y: 3840, width: 210, height: 24, moveX: 200, speed: 2.5, color: '#34d399' },
  ],
  coins: [
    { x: 450, y: 400 },
    { x: 540, y: 540 },
    { x: 360, y: 800 },
    { x: 450, y: 1180 },
    { x: 450, y: 1420 },
    { x: 450, y: 1640 },
    { x: 340, y: 1940 },
    { x: 450, y: 2290 },
    { x: 450, y: 2640 },
    { x: 330, y: 2880 },
    { x: 450, y: 3250 },
    { x: 450, y: 3740 },
  ],
};
