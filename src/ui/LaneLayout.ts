import { LAYOUT, VIEW } from '../config/layout';

/** Lane geometry shared by the views and input. Lane 0 is the leftmost on screen. */
export class LaneLayout {
  readonly laneWidth: number;

  constructor(readonly laneCount: number) {
    this.laneWidth = VIEW.width / laneCount;
  }

  centerX(lane: number): number {
    return this.toPixelX(lane + 0.5);
  }

  /** Core lane units (lane i spans i..i+1) to canvas pixels. */
  toPixelX(x: number): number {
    return x * this.laneWidth;
  }

  toLaneX(pixelX: number): number {
    return pixelX / this.laneWidth;
  }

  /** Screen y for a field position (0 = start of the fall, 1 = missed). */
  fallY(position: number): number {
    return LAYOUT.fallTopY + (LAYOUT.fallBottomY - LAYOUT.fallTopY) * position;
  }
}
