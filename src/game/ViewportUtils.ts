import { Position } from './types';
import { CameraState } from './Camera';

export interface VisibleCellBounds {
  minX: number; // Grid coordinates
  maxX: number;
  minY: number;
  maxY: number;
}

/**
 * Calculate which cells are visible in the viewport
 * @param camera - Current camera state
 * @param cellSize - Size of each cell in pixels
 * @param bufferCells - Number of cells to add as buffer beyond visible area (default: 2)
 * @returns Grid coordinates of visible cell bounds
 */
export function getVisibleCellBounds(
  camera: CameraState,
  cellSize: number,
  bufferCells: number = 2
): VisibleCellBounds {
  // Calculate viewport bounds in pixel coordinates
  const halfWidth = (camera.viewportWidth / 2) / camera.zoom;
  const halfHeight = (camera.viewportHeight / 2) / camera.zoom;

  const minPixelX = camera.currentX - halfWidth;
  const maxPixelX = camera.currentX + halfWidth;
  const minPixelY = camera.currentY - halfHeight;
  const maxPixelY = camera.currentY + halfHeight;

  // Convert to grid coordinates
  const minCellX = Math.floor(minPixelX / cellSize) - bufferCells;
  const maxCellX = Math.ceil(maxPixelX / cellSize) + bufferCells;
  const minCellY = Math.floor(minPixelY / cellSize) - bufferCells;
  const maxCellY = Math.ceil(maxPixelY / cellSize) + bufferCells;

  return {
    minX: minCellX,
    maxX: maxCellX,
    minY: minCellY,
    maxY: maxCellY,
  };
}

/**
 * Convert pixel position to grid coordinates
 * @param pixelX - X position in pixels
 * @param pixelY - Y position in pixels
 * @param cellSize - Size of each cell in pixels
 * @returns Grid position
 */
export function pixelToGrid(pixelX: number, pixelY: number, cellSize: number): Position {
  return {
    x: Math.floor(pixelX / cellSize),
    y: Math.floor(pixelY / cellSize),
  };
}

/**
 * Convert grid position to pixel coordinates (center of cell)
 * @param gridX - X position in grid coordinates
 * @param gridY - Y position in grid coordinates
 * @param cellSize - Size of each cell in pixels
 * @returns Pixel position (center of cell)
 */
export function gridToPixel(gridX: number, gridY: number, cellSize: number): Position {
  return {
    x: gridX * cellSize + cellSize / 2,
    y: gridY * cellSize + cellSize / 2,
  };
}

/**
 * Convert grid position to top-left pixel coordinates
 * @param gridX - X position in grid coordinates
 * @param gridY - Y position in grid coordinates
 * @param cellSize - Size of each cell in pixels
 * @returns Pixel position (top-left corner of cell)
 */
export function gridToPixelTopLeft(gridX: number, gridY: number, cellSize: number): Position {
  return {
    x: gridX * cellSize,
    y: gridY * cellSize,
  };
}

/**
 * Check if a cell is within the visible bounds
 * @param cellX - Cell X coordinate
 * @param cellY - Cell Y coordinate
 * @param bounds - Visible cell bounds
 * @returns True if cell is visible
 */
export function isCellVisible(
  cellX: number,
  cellY: number,
  bounds: VisibleCellBounds
): boolean {
  return (
    cellX >= bounds.minX &&
    cellX <= bounds.maxX &&
    cellY >= bounds.minY &&
    cellY <= bounds.maxY
  );
}

/**
 * Linear interpolation between two values
 * @param start - Starting value
 * @param end - Ending value
 * @param factor - Interpolation factor (0-1)
 * @returns Interpolated value
 */
export function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * factor;
}

/**
 * Convert world coordinates to screen coordinates
 * @param worldX - World X position in pixels
 * @param worldY - World Y position in pixels
 * @param camera - Camera state
 * @returns Screen position relative to viewport
 */
export function worldToScreen(worldX: number, worldY: number, camera: CameraState): Position {
  const halfWidth = camera.viewportWidth / 2;
  const halfHeight = camera.viewportHeight / 2;

  return {
    x: (worldX - camera.currentX) * camera.zoom + halfWidth,
    y: (worldY - camera.currentY) * camera.zoom + halfHeight,
  };
}

/**
 * Convert screen coordinates to world coordinates
 * @param screenX - Screen X position
 * @param screenY - Screen Y position
 * @param camera - Camera state
 * @returns World position in pixels
 */
export function screenToWorld(screenX: number, screenY: number, camera: CameraState): Position {
  const halfWidth = camera.viewportWidth / 2;
  const halfHeight = camera.viewportHeight / 2;

  return {
    x: (screenX - halfWidth) / camera.zoom + camera.currentX,
    y: (screenY - halfHeight) / camera.zoom + camera.currentY,
  };
}

/**
 * Calculate the distance between two positions
 * @param pos1 - First position
 * @param pos2 - Second position
 * @returns Distance in pixels
 */
export function distance(pos1: Position, pos2: Position): number {
  const dx = pos2.x - pos1.x;
  const dy = pos2.y - pos1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Clamp a value between min and max
 * @param value - Value to clamp
 * @param min - Minimum value
 * @param max - Maximum value
 * @returns Clamped value
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
