import { WORLD_WIDTH, type LevelDef } from '../game/GameConfig';

export const level06: LevelDef = {
  id: 6,
  name: 'Hammer Time',
  subtitle: 'Dodge giant swinging hammers, pendulums, and falling bridges.',
  difficulty: 'Hard',
  worldWidth: WORLD_WIDTH,
  worldHeight: 3800,
  spawnX: 200,
  spawnY: 165,
  finishY: 3580,
  finishX: 450,
  finishWidth: 480,
  skyTop: '#1c1026',
  skyMid: '#4c1d95',
  skyBottom: '#7e22ce',
  accentColor: '#f97316',
  targetScores: [1200, 2300, 3600],
  coinReward: 185,
  obstacles: [
    { type: 'platform', x: 200, y: 240, width: 200, height: 26, color: '#f97316' },
    // First giant swinging hammer
    { type: 'hammer', x: 450, y: 420, armLength: 210, speed: 1.9, swingArc: 1.05, phase: 0 },
    { type: 'ramp', x: 640, y: 740, width: 270, height: 26, angle: -0.26, color: '#64748b' },
    // Falling platforms
    { type: 'falling_platform', x: 290, y: 980, width: 200, height: 24, color: '#fb7185' },
    { type: 'falling_platform', x: 560, y: 1170, width: 200, height: 24, color: '#fb7185' },
    // Heavy bowling balls on a chute
    { type: 'bowling_ball', x: 240, y: 900, radius: 26 },
    { type: 'bowling_ball', x: 660, y: 1090, radius: 26 },
    // Narrow passage flanked by hammers
    { type: 'wall', x: 140, y: 1460, width: 220, height: 32, color: '#475569' },
    { type: 'wall', x: 760, y: 1460, width: 220, height: 32, color: '#475569' },
    { type: 'pendulum', x: 450, y: 1320, armLength: 220, radius: 38, speed: 2.2, swingArc: 1.0, phase: 1.2 },
    // Twin hammers
    { type: 'hammer', x: 240, y: 1820, armLength: 190, speed: 2.1, swingArc: 0.95, phase: 0.4 },
    { type: 'hammer', x: 660, y: 1820, armLength: 190, speed: 2.1, swingArc: 0.95, phase: Math.PI + 0.4 },
    { type: 'springboard', x: 450, y: 2220, width: 170, height: 26, power: 19 },
    // Side hazard spikes (avoidable!)
    { type: 'spikes', x: 95, y: 2540, width: 130, height: 28 },
    { type: 'spikes', x: 805, y: 2540, width: 130, height: 28 },
    { type: 'pendulum', x: 450, y: 2380, armLength: 230, radius: 40, speed: 2.4, swingArc: 1.1 },
    { type: 'falling_platform', x: 450, y: 2820, width: 240, height: 24, color: '#fb7185' },
    { type: 'boxing_glove', x: 140, y: 3060, hitSide: 'right', speed: 2.5, range: 170 },
    { type: 'bumper', x: 640, y: 3120, radius: 38, color: '#facc15' },
    { type: 'hammer', x: 450, y: 3180, armLength: 185, speed: 2.3, swingArc: 0.92, phase: 2.0 },
  ],
  coins: [
    { x: 350, y: 370 },
    { x: 450, y: 610 },
    { x: 290, y: 920 },
    { x: 560, y: 1110 },
    { x: 450, y: 1440 },
    { x: 450, y: 1740 },
    { x: 340, y: 2040 },
    { x: 560, y: 2040 },
    { x: 450, y: 2560 },
    { x: 450, y: 2740 },
    { x: 330, y: 3020 },
    { x: 590, y: 3340 },
  ],
};
