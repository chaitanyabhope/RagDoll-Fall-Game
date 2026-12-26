import Matter from 'matter-js';
import {
  COLLISION_CATEGORIES,
  PHYSICS_CONFIG,
  type FacialExpression,
} from './GameConfig';
import { clamp } from './rules';

export interface RagdollParts {
  head: Matter.Body;
  torso: Matter.Body;
  upperArmL: Matter.Body;
  lowerArmL: Matter.Body;
  upperArmR: Matter.Body;
  lowerArmR: Matter.Body;
  upperLegL: Matter.Body;
  lowerLegL: Matter.Body;
  upperLegR: Matter.Body;
  lowerLegR: Matter.Body;
}

export class Ragdoll {
  public readonly parts: RagdollParts;
  public readonly allBodies: Matter.Body[];
  public readonly constraints: Matter.Constraint[];
  public readonly composite: Matter.Composite;

  public expression: FacialExpression = 'normal';
  private expressionTimer = 0;
  private hitFlashTimer = 0;
  private totalAngleTracked = 0;
  private lastTorsoAngle = 0;
  private spawnAngleInitialized = false;
  public fullRotations = 0;
  public spinningStarsTimer = 0;

  constructor(x: number, y: number, isStatic = true) {
    const group = Matter.Body.nextGroup(true);
    const common: Matter.IBodyDefinition = {
      collisionFilter: {
        group,
        category: COLLISION_CATEGORIES.RAGDOLL,
        mask: COLLISION_CATEGORIES.WORLD | COLLISION_CATEGORIES.PROP | COLLISION_CATEGORIES.HAZARD | COLLISION_CATEGORIES.SENSOR,
      },
      density: PHYSICS_CONFIG.ragdollDensity,
      friction: PHYSICS_CONFIG.ragdollFriction,
      frictionAir: PHYSICS_CONFIG.ragdollFrictionAir,
      restitution: PHYSICS_CONFIG.ragdollRestitution,
      isStatic: false,
    };

    const head = Matter.Bodies.circle(x, y - 38, 17, {
      ...common,
      label: 'ragdoll_head',
      restitution: 0.48,
      density: PHYSICS_CONFIG.ragdollDensity * 1.15,
    });

    const torso = Matter.Bodies.rectangle(x, y, 28, 44, {
      ...common,
      label: 'ragdoll_torso',
      chamfer: { radius: 10 },
      density: PHYSICS_CONFIG.ragdollDensity * 1.45,
    });

    const upperArmL = Matter.Bodies.rectangle(x - 20, y - 10, 12, 24, {
      ...common,
      label: 'ragdoll_upper_arm_l',
      chamfer: { radius: 5 },
      angle: 0.25,
    });
    const lowerArmL = Matter.Bodies.rectangle(x - 27, y + 12, 11, 22, {
      ...common,
      label: 'ragdoll_lower_arm_l',
      chamfer: { radius: 5 },
      angle: 0.15,
    });

    const upperArmR = Matter.Bodies.rectangle(x + 20, y - 10, 12, 24, {
      ...common,
      label: 'ragdoll_upper_arm_r',
      chamfer: { radius: 5 },
      angle: -0.25,
    });
    const lowerArmR = Matter.Bodies.rectangle(x + 27, y + 12, 11, 22, {
      ...common,
      label: 'ragdoll_lower_arm_r',
      chamfer: { radius: 5 },
      angle: -0.15,
    });

    const upperLegL = Matter.Bodies.rectangle(x - 9, y + 32, 14, 26, {
      ...common,
      label: 'ragdoll_upper_leg_l',
      chamfer: { radius: 6 },
    });
    const lowerLegL = Matter.Bodies.rectangle(x - 10, y + 56, 12, 26, {
      ...common,
      label: 'ragdoll_lower_leg_l',
      chamfer: { radius: 5 },
      restitution: 0.56,
    });

    const upperLegR = Matter.Bodies.rectangle(x + 9, y + 32, 14, 26, {
      ...common,
      label: 'ragdoll_upper_leg_r',
      chamfer: { radius: 6 },
    });
    const lowerLegR = Matter.Bodies.rectangle(x + 10, y + 56, 12, 26, {
      ...common,
      label: 'ragdoll_lower_leg_r',
      chamfer: { radius: 5 },
      restitution: 0.56,
    });

    this.parts = {
      head,
      torso,
      upperArmL,
      lowerArmL,
      upperArmR,
      lowerArmR,
      upperLegL,
      lowerLegL,
      upperLegR,
      lowerLegR,
    };

    this.allBodies = [
      head,
      torso,
      upperArmL,
      lowerArmL,
      upperArmR,
      lowerArmR,
      upperLegL,
      lowerLegL,
      upperLegR,
      lowerLegR,
    ];

    if (isStatic) {
      for (const body of this.allBodies) {
        Matter.Body.setStatic(body, true);
      }
    }

    const joint = (
      bodyA: Matter.Body,
      bodyB: Matter.Body,
      pointA: { x: number; y: number },
      pointB: { x: number; y: number },
      stiffness = 0.72,
      damping = 0.2,
    ) =>
      Matter.Constraint.create({
        bodyA,
        bodyB,
        pointA,
        pointB,
        stiffness,
        damping,
        length: 0,
      });

    this.constraints = [
      // Neck
      joint(head, torso, { x: 0, y: 15 }, { x: 0, y: -22 }, 0.78, 0.22),
      // Shoulders
      joint(torso, upperArmL, { x: -13, y: -15 }, { x: 0, y: -10 }, 0.68, 0.18),
      joint(torso, upperArmR, { x: 13, y: -15 }, { x: 0, y: -10 }, 0.68, 0.18),
      // Elbows
      joint(upperArmL, lowerArmL, { x: 0, y: 10 }, { x: 0, y: -9 }, 0.62, 0.16),
      joint(upperArmR, lowerArmR, { x: 0, y: 10 }, { x: 0, y: -9 }, 0.62, 0.16),
      // Hips
      joint(torso, upperLegL, { x: -8, y: 20 }, { x: 0, y: -11 }, 0.72, 0.2),
      joint(torso, upperLegR, { x: 8, y: 20 }, { x: 0, y: -11 }, 0.72, 0.2),
      // Knees
      joint(upperLegL, lowerLegL, { x: 0, y: 11 }, { x: 0, y: -11 }, 0.65, 0.18),
      joint(upperLegR, lowerLegR, { x: 0, y: 11 }, { x: 0, y: -11 }, 0.65, 0.18),
    ];

    this.composite = Matter.Composite.create({ label: 'ragdoll' });
    Matter.Composite.add(this.composite, [...this.allBodies, ...this.constraints]);
  }

  public releaseAndLaunch(vx: number, vy: number): void {
    for (const body of this.allBodies) {
      Matter.Body.setStatic(body, false);
      Matter.Body.setVelocity(body, { x: vx, y: vy });
    }
    // Give a playful slight tumble so the launch immediately feels alive and floppy
    const spin = vx >= 0 ? 0.08 : -0.08;
    Matter.Body.setAngularVelocity(this.parts.torso, spin);
    Matter.Body.setAngularVelocity(this.parts.head, spin * 1.4);
    this.setExpression('shocked', 1.4);
    this.lastTorsoAngle = this.parts.torso.angle;
    this.spawnAngleInitialized = true;
  }

  public applyImpulseToAll(ix: number, iy: number, torque = 0): void {
    for (const body of this.allBodies) {
      if (body.isStatic) continue;
      Matter.Body.setVelocity(body, {
        x: clamp(body.velocity.x + ix, -PHYSICS_CONFIG.maxSpeed, PHYSICS_CONFIG.maxSpeed),
        y: clamp(body.velocity.y + iy, -PHYSICS_CONFIG.maxSpeed, PHYSICS_CONFIG.maxSpeed),
      });
    }
    if (torque !== 0) {
      Matter.Body.setAngularVelocity(
        this.parts.torso,
        clamp(
          this.parts.torso.angularVelocity + torque,
          -PHYSICS_CONFIG.maxAngularVelocity,
          PHYSICS_CONFIG.maxAngularVelocity,
        ),
      );
    }
  }

  public applyWindForce(fx: number, fy: number): void {
    for (const body of this.allBodies) {
      if (body.isStatic) continue;
      Matter.Body.applyForce(body, body.position, {
        x: fx * body.mass,
        y: fy * body.mass,
      });
    }
  }

  public setExpression(expr: FacialExpression, durationSec = 0.85): void {
    if (this.expression === 'ko' && expr !== 'ko') return;
    this.expression = expr;
    this.expressionTimer = durationSec;
    if (expr === 'dizzy' || expr === 'ko') {
      this.spinningStarsTimer = Math.max(this.spinningStarsTimer, durationSec);
    }
  }

  public triggerHitFlash(durationSec = 0.06): void {
    this.hitFlashTimer = Math.max(this.hitFlashTimer, durationSec);
  }

  public isHitFlashing(): boolean {
    return this.hitFlashTimer > 0;
  }

  public getPosition(): { x: number; y: number } {
    return this.parts.torso.position;
  }

  public getSpeed(): number {
    return Math.hypot(this.parts.torso.velocity.x, this.parts.torso.velocity.y);
  }

  public getMaxY(): number {
    let maxY = this.parts.torso.position.y;
    for (const b of this.allBodies) {
      if (b.position.y > maxY) maxY = b.position.y;
    }
    return maxY;
  }

  public update(dtSec: number, onFullRotation?: () => void): void {
    // Clamp extreme velocities & angular velocities so physics stays rock solid
    for (const body of this.allBodies) {
      if (body.isStatic) continue;
      const vx = clamp(body.velocity.x, -PHYSICS_CONFIG.maxSpeed, PHYSICS_CONFIG.maxSpeed);
      const vy = clamp(body.velocity.y, -PHYSICS_CONFIG.maxSpeed, PHYSICS_CONFIG.maxSpeed);
      if (vx !== body.velocity.x || vy !== body.velocity.y) {
        Matter.Body.setVelocity(body, { x: vx, y: vy });
      }
      const av = clamp(
        body.angularVelocity,
        -PHYSICS_CONFIG.maxAngularVelocity,
        PHYSICS_CONFIG.maxAngularVelocity,
      );
      if (av !== body.angularVelocity) {
        Matter.Body.setAngularVelocity(body, av);
      }
    }

    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dtSec);
    }

    if (this.spinningStarsTimer > 0) {
      this.spinningStarsTimer = Math.max(0, this.spinningStarsTimer - dtSec);
    }

    if (this.expression !== 'ko' && this.expressionTimer > 0) {
      this.expressionTimer -= dtSec;
      if (this.expressionTimer <= 0) {
        const speed = this.getSpeed();
        this.expression = speed > 13 ? 'shocked' : speed < 2 ? 'happy' : 'normal';
      }
    }

    // Track full 360-degree spins
    if (!this.parts.torso.isStatic) {
      if (!this.spawnAngleInitialized) {
        this.lastTorsoAngle = this.parts.torso.angle;
        this.spawnAngleInitialized = true;
      } else {
        const delta = this.parts.torso.angle - this.lastTorsoAngle;
        this.lastTorsoAngle = this.parts.torso.angle;
        this.totalAngleTracked += Math.abs(delta);
        const fullTurn = Math.PI * 2;
        if (this.totalAngleTracked >= fullTurn) {
          this.totalAngleTracked -= fullTurn;
          this.fullRotations += 1;
          this.setExpression('dizzy', 0.9);
          onFullRotation?.();
        }
      }
    }
  }
}
