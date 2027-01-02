/**
 * Changes the prayer step after a short fade. Taps that arrive during the fade
 * are ignored, so a quick double tap moves one step and can never run past
 * either end of the Rosary.
 */
export class StepChange {
  private timer: ReturnType<typeof setTimeout> | null = null;
  private readonly fadeMs: number;

  constructor(fadeMs: number) {
    this.fadeMs = fadeMs;
  }

  get pending(): boolean {
    return this.timer !== null;
  }

  /** Returns false, and does nothing, when a change is under way or there is no such step. */
  start(target: number, stepCount: number, onChange: (target: number) => void): boolean {
    if (this.pending || target < 0 || target >= stepCount) return false;
    this.timer = setTimeout(() => {
      this.timer = null;
      onChange(target);
    }, this.fadeMs);
    return true;
  }

  cancel(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }
}
