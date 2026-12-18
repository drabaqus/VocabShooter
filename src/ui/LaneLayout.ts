import { LAYOUT, VIEW } from '../config/layout';

/** Lane geometry shared by the views and input. Lane 0 is the leftmost on screen. */
export class LaneLayout {
  readonly laneWidth: number;

  constructor(readonly laneCount: number) {
    this.laneWidth = VIEW.width / laneCount;
  }

  centerX(lane: number): number {
    return this.laneWidth * (lane + 0.5);
  }

  laneAt(x: number): number {
    return Math.min(this.laneCount - 1, Math.max(0, Math.floor(x / this.laneWidth)));
  }

  /** Screen y of the falling row's centre for progress 0..1. */
  fallY(progress: number): number {
    return LAYOUT.fallTopY + (LAYOUT.fallBottomY - LAYOUT.fallTopY) * progress;
  }
}
