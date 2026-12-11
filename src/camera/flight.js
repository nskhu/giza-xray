import { Vector3 } from 'three';

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Animated camera move that keeps the orbit controls consistent. */
export class Flight {
  /**
   * @param {import('three').PerspectiveCamera} camera
   * @param {import('three/examples/jsm/controls/OrbitControls.js').OrbitControls} controls
   * @param {{ duration: number, reducedMotion: boolean }} options
   */
  constructor(camera, controls, { duration, reducedMotion }) {
    this.camera = camera;
    this.controls = controls;
    this.duration = reducedMotion ? 0 : duration;
    this.active = false;
    this.start = 0;
    this.fromTarget = new Vector3();
    this.toTarget = new Vector3();
    this.fromPos = new Vector3();
    this.toPos = new Vector3();
    this.heading = new Vector3();
    // Any manual interaction cancels the flight so the user never fights it.
    controls.addEventListener('start', () => this.cancel());
  }

  /**
   * @param {Vector3} target point to look at
   * @param {number} distance camera distance from the target
   * @param {Vector3} [direction] unit vector from target to camera; defaults to the current heading
   * @param {{ instant?: boolean }} [options] jump without animating
   */
  to(target, distance, direction, { instant = false } = {}) {
    if (direction) this.heading.copy(direction);
    else this.heading.copy(this.camera.position).sub(this.controls.target).normalize();
    this.toTarget.copy(target);
    this.toPos.copy(target).addScaledVector(this.heading, distance);
    if (instant || this.duration === 0) {
      this.controls.target.copy(this.toTarget);
      this.camera.position.copy(this.toPos);
      this.active = false;
      return;
    }
    this.fromTarget.copy(this.controls.target);
    this.fromPos.copy(this.camera.position);
    this.start = performance.now();
    this.active = true;
  }

  cancel() {
    this.active = false;
  }

  /** @param {number} now timestamp from requestAnimationFrame */
  update(now) {
    if (!this.active) return;
    const t = Math.min(1, Math.max(0, (now - this.start) / this.duration));
    const e = easeInOutCubic(t);
    this.controls.target.lerpVectors(this.fromTarget, this.toTarget, e);
    this.camera.position.lerpVectors(this.fromPos, this.toPos, e);
    this.controls.dispatchEvent({ type: 'change' }); // tells the render loop the view moved
    if (t >= 1) this.active = false;
  }
}
