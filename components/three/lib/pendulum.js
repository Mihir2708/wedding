/**
 * Damped pendulum on two axes. Scrolling, the breeze, a passing pointer and
 * `kick` all push the same weight, so every movement dies away naturally.
 */
export class Pendulum {
  constructor({ stiffness = 15, damping = 1.1, phase = 0, breeze = 0.32 } = {}) {
    Object.assign(this, { stiffness, damping, phase, breeze, x: 0, z: 0, vx: 0, vz: 0, scroll: null });
  }

  kick(vx, vz) {
    this.vx += vx;
    this.vz += vz;
  }

  step(time, delta) {
    const { scrollY } = window;
    const moved = this.scroll === null ? 0 : Math.max(-70, Math.min(70, scrollY - this.scroll));
    this.scroll = scrollY;
    const wind = Math.sin(time * 1.1 + this.phase) + 0.5 * Math.sin(time * 1.9 + this.phase * 2.3);
    /* Small sub-steps keep the swing stable at low frame rates. */
    const steps = Math.max(1, Math.ceil(delta / 0.012));
    const dt = delta / steps;
    for (let i = 0; i < steps; i++) {
      this.vx += (-this.stiffness * this.x - this.damping * this.vx + moved * 0.085) * dt;
      this.vz += (-this.stiffness * this.z - this.damping * this.vz + wind * this.breeze + moved * 0.03 * Math.cos(this.phase)) * dt;
      this.x += this.vx * dt;
      this.z += this.vz * dt;
    }
    this.x = Math.max(-0.7, Math.min(0.7, this.x));
    this.z = Math.max(-0.5, Math.min(0.5, this.z));
  }
}
