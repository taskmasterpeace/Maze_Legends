import { Position } from './types';
import { lerp } from './ViewportUtils';

export interface CameraState {
  // Current camera position (lerped, smooth)
  currentX: number;
  currentY: number;

  // Target position (player's actual position)
  targetX: number;
  targetY: number;

  // Viewport dimensions
  viewportWidth: number;
  viewportHeight: number;

  // Zoom level (1.0 = default)
  zoom: number;

  // Smoothing factor (0-1, higher = smoother but more lag)
  smoothing: number;
}

export class CameraManager {
  private static readonly FPS_BASELINE = 60; // Frame rate normalization baseline
  private state: CameraState;

  constructor(
    initialPosition: Position,
    viewportSize: { width: number; height: number }
  ) {
    this.state = {
      currentX: initialPosition.x,
      currentY: initialPosition.y,
      targetX: initialPosition.x,
      targetY: initialPosition.y,
      viewportWidth: viewportSize.width,
      viewportHeight: viewportSize.height,
      zoom: 1.0,
      smoothing: 0.85, // Good balance between smoothness and responsiveness
    };
  }

  /**
   * Update camera to follow target position
   * @param targetPosition - The position the camera should follow (usually player position)
   * @param deltaTime - Time since last frame in seconds
   */
  update(targetPosition: Position, deltaTime: number): void {
    // Validate deltaTime to prevent NaN corruption
    if (!isFinite(deltaTime) || deltaTime < 0 || deltaTime > 1.0) {
      return;
    }

    // Update target position
    this.state.targetX = targetPosition.x;
    this.state.targetY = targetPosition.y;

    // Exponential smoothing for smooth camera movement
    const lerpFactor = 1 - Math.pow(this.state.smoothing, deltaTime * CameraManager.FPS_BASELINE);

    // Lerp current position towards target
    this.state.currentX = lerp(this.state.currentX, this.state.targetX, lerpFactor);
    this.state.currentY = lerp(this.state.currentY, this.state.targetY, lerpFactor);
  }

  /**
   * Get current camera state (read-only)
   */
  getState(): Readonly<CameraState> {
    return this.state;
  }

  /**
   * Set camera to exact position without smoothing
   * Useful for initial positioning or teleportation
   */
  setPosition(position: Position): void {
    this.state.currentX = position.x;
    this.state.currentY = position.y;
    this.state.targetX = position.x;
    this.state.targetY = position.y;
  }

  /**
   * Get viewport bounds in pixel coordinates
   * Returns the rectangle of the visible area
   */
  getViewportBounds(): { minX: number; maxX: number; minY: number; maxY: number } {
    const halfWidth = (this.state.viewportWidth / 2) / this.state.zoom;
    const halfHeight = (this.state.viewportHeight / 2) / this.state.zoom;

    return {
      minX: this.state.currentX - halfWidth,
      maxX: this.state.currentX + halfWidth,
      minY: this.state.currentY - halfHeight,
      maxY: this.state.currentY + halfHeight,
    };
  }

  /**
   * Clamp camera position to maze bounds
   * Prevents camera from showing empty space outside the maze
   * @param mazeWidth - Width of maze in cells
   * @param mazeHeight - Height of maze in cells
   * @param cellSize - Size of each cell in pixels
   */
  clampToBounds(mazeWidth: number, mazeHeight: number, cellSize: number): void {
    const mazePixelWidth = mazeWidth * cellSize;
    const mazePixelHeight = mazeHeight * cellSize;

    const halfViewportWidth = (this.state.viewportWidth / 2) / this.state.zoom;
    const halfViewportHeight = (this.state.viewportHeight / 2) / this.state.zoom;

    // Calculate clamping bounds
    // If viewport is larger than maze, center on maze
    let minX: number, maxX: number, minY: number, maxY: number;

    if (this.state.viewportWidth / this.state.zoom >= mazePixelWidth) {
      // Viewport wider than maze - center horizontally
      minX = maxX = mazePixelWidth / 2;
    } else {
      // Normal clamping
      minX = halfViewportWidth;
      maxX = mazePixelWidth - halfViewportWidth;
    }

    if (this.state.viewportHeight / this.state.zoom >= mazePixelHeight) {
      // Viewport taller than maze - center vertically
      minY = maxY = mazePixelHeight / 2;
    } else {
      // Normal clamping
      minY = halfViewportHeight;
      maxY = mazePixelHeight - halfViewportHeight;
    }

    // Clamp both current and target positions to prevent drift
    this.state.currentX = Math.max(minX, Math.min(maxX, this.state.currentX));
    this.state.currentY = Math.max(minY, Math.min(maxY, this.state.currentY));
    this.state.targetX = Math.max(minX, Math.min(maxX, this.state.targetX));
    this.state.targetY = Math.max(minY, Math.min(maxY, this.state.targetY));
  }

  /**
   * Update viewport size (e.g., when window is resized)
   */
  setViewportSize(width: number, height: number): void {
    this.state.viewportWidth = width;
    this.state.viewportHeight = height;
  }

  /**
   * Set zoom level
   * @param zoom - Zoom level (1.0 = default, >1 = zoomed in, <1 = zoomed out)
   */
  setZoom(zoom: number): void {
    this.state.zoom = Math.max(0.1, Math.min(5.0, zoom)); // Clamp between 0.1x and 5x
  }

  /**
   * Set smoothing factor
   * @param smoothing - Smoothing factor (0-0.999, higher = smoother but more lag)
   */
  setSmoothing(smoothing: number): void {
    // Clamp between 0 and 0.999 to prevent camera freeze when smoothing=1.0
    // (1.0 causes lerpFactor = 0, which freezes the camera)
    this.state.smoothing = Math.max(0, Math.min(0.999, smoothing));
  }
}
