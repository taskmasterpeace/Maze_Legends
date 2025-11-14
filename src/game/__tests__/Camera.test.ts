/**
 * Comprehensive Unit Tests for Camera System
 *
 * Test Coverage:
 * - CameraManager core functionality
 * - Camera clamping behavior
 * - Edge cases and boundary conditions
 * - Performance metrics
 * - ViewportUtils functions
 *
 * Run with: npm test Camera.test.ts
 */

import { CameraManager, CameraState } from '../Camera';
import {
  getVisibleCellBounds,
  pixelToGrid,
  gridToPixel,
  gridToPixelTopLeft,
  isCellVisible,
  lerp,
  worldToScreen,
  screenToWorld,
  distance,
  clamp,
} from '../ViewportUtils';
import { Position } from '../types';

describe('CameraManager', () => {
  describe('Initialization', () => {
    it('should initialize with correct default values', () => {
      const camera = new CameraManager({ x: 100, y: 200 }, { width: 800, height: 600 });
      const state = camera.getState();

      expect(state.currentX).toBe(100);
      expect(state.currentY).toBe(200);
      expect(state.targetX).toBe(100);
      expect(state.targetY).toBe(200);
      expect(state.viewportWidth).toBe(800);
      expect(state.viewportHeight).toBe(600);
      expect(state.zoom).toBe(1.0);
      expect(state.smoothing).toBe(0.85);
    });

    it('should handle small viewport sizes', () => {
      const camera = new CameraManager({ x: 50, y: 50 }, { width: 320, height: 240 });
      const state = camera.getState();

      expect(state.viewportWidth).toBe(320);
      expect(state.viewportHeight).toBe(240);
    });

    it('should handle large viewport sizes', () => {
      const camera = new CameraManager({ x: 500, y: 500 }, { width: 3840, height: 2160 });
      const state = camera.getState();

      expect(state.viewportWidth).toBe(3840);
      expect(state.viewportHeight).toBe(2160);
    });

    it('should handle zero initial position', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });
      const state = camera.getState();

      expect(state.currentX).toBe(0);
      expect(state.currentY).toBe(0);
    });
  });

  describe('update() method', () => {
    it('should update target position', () => {
      const camera = new CameraManager({ x: 100, y: 100 }, { width: 800, height: 600 });
      camera.update({ x: 200, y: 300 }, 1 / 60);
      const state = camera.getState();

      expect(state.targetX).toBe(200);
      expect(state.targetY).toBe(300);
    });

    it('should smoothly lerp toward target with standard deltaTime (16.67ms)', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });
      camera.update({ x: 100, y: 100 }, 0.016);
      const state = camera.getState();

      // Should move toward target but not reach it
      expect(state.currentX).toBeGreaterThan(0);
      expect(state.currentX).toBeLessThan(100);
      expect(state.currentY).toBeGreaterThan(0);
      expect(state.currentY).toBeLessThan(100);
    });

    it('should smoothly lerp toward target with 33ms deltaTime', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });
      camera.update({ x: 100, y: 100 }, 0.033);
      const state = camera.getState();

      // Larger deltaTime should move further
      expect(state.currentX).toBeGreaterThan(0);
      expect(state.currentX).toBeLessThan(100);
    });

    it('should handle deltaTime = 0 gracefully', () => {
      const camera = new CameraManager({ x: 100, y: 100 }, { width: 800, height: 600 });
      const initialState = camera.getState();

      camera.update({ x: 200, y: 200 }, 0);
      const state = camera.getState();

      // With deltaTime = 0, lerpFactor should be 0, so no movement
      expect(state.currentX).toBe(initialState.currentX);
      expect(state.currentY).toBe(initialState.currentY);
    });

    it('should handle negative deltaTime (edge case)', () => {
      const camera = new CameraManager({ x: 100, y: 100 }, { width: 800, height: 600 });

      // Negative deltaTime is invalid but shouldn't crash
      expect(() => {
        camera.update({ x: 200, y: 200 }, -0.016);
      }).not.toThrow();
    });

    it('should handle very large deltaTime (frame drop)', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });
      camera.update({ x: 100, y: 100 }, 1.0); // 1 second frame time
      const state = camera.getState();

      // Should still move smoothly, just further
      expect(state.currentX).toBeGreaterThan(0);
      expect(state.currentY).toBeGreaterThan(0);
    });

    it('should converge to target over multiple frames', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });

      // Simulate 60 frames
      for (let i = 0; i < 60; i++) {
        camera.update({ x: 100, y: 100 }, 1 / 60);
      }

      const state = camera.getState();
      // Should be very close to target after 60 frames
      expect(state.currentX).toBeGreaterThan(95);
      expect(state.currentY).toBeGreaterThan(95);
    });

    it('should follow moving target', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });

      // Target moves each frame
      for (let i = 0; i < 30; i++) {
        camera.update({ x: i * 10, y: i * 10 }, 1 / 60);
      }

      const state = camera.getState();
      // Camera should lag behind moving target
      expect(state.currentX).toBeGreaterThan(0);
      expect(state.currentX).toBeLessThan(290); // Target is at 290
    });
  });

  describe('Smoothing parameter', () => {
    it('should have instant snap with smoothing = 0.0', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });
      camera.setSmoothing(0.0);
      camera.update({ x: 100, y: 100 }, 1 / 60);
      const state = camera.getState();

      // With smoothing = 0, should snap instantly
      expect(state.currentX).toBeCloseTo(100, 5);
      expect(state.currentY).toBeCloseTo(100, 5);
    });

    it('should have very smooth with smoothing = 0.9', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });
      camera.setSmoothing(0.9);
      camera.update({ x: 100, y: 100 }, 1 / 60);
      const state = camera.getState();

      // High smoothing = slower movement
      expect(state.currentX).toBeLessThan(20);
      expect(state.currentY).toBeLessThan(20);
    });

    it('should have extremely slow with smoothing = 0.99', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });
      camera.setSmoothing(0.99);
      camera.update({ x: 100, y: 100 }, 1 / 60);
      const state = camera.getState();

      // Very high smoothing = very slow movement
      expect(state.currentX).toBeLessThan(5);
      expect(state.currentY).toBeLessThan(5);
    });

    it('FIXED: should not freeze with smoothing = 1.0 (clamped to 0.999)', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });
      camera.setSmoothing(1.0);
      camera.update({ x: 100, y: 100 }, 1 / 60);
      const state = camera.getState();

      // FIXED: Smoothing is clamped to 0.999, so camera moves (not frozen)
      expect(state.currentX).toBeGreaterThan(0);
      expect(state.currentY).toBeGreaterThan(0);
      expect(state.currentX).toBeLessThan(100); // Hasn't reached target yet due to smoothing
      expect(state.currentY).toBeLessThan(100);
    });

    it('should clamp smoothing to valid range [0, 0.999]', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });

      camera.setSmoothing(-0.5);
      expect(camera.getState().smoothing).toBe(0);

      camera.setSmoothing(1.5);
      expect(camera.getState().smoothing).toBe(0.999); // Clamped to 0.999 to prevent freeze
    });
  });

  describe('setPosition() method', () => {
    it('should instantly set position without smoothing', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });
      camera.setPosition({ x: 500, y: 600 });
      const state = camera.getState();

      expect(state.currentX).toBe(500);
      expect(state.currentY).toBe(600);
      expect(state.targetX).toBe(500);
      expect(state.targetY).toBe(600);
    });

    it('should override previous target', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });
      camera.update({ x: 1000, y: 1000 }, 1 / 60);
      camera.setPosition({ x: 100, y: 100 });
      const state = camera.getState();

      expect(state.currentX).toBe(100);
      expect(state.currentY).toBe(100);
      expect(state.targetX).toBe(100);
      expect(state.targetY).toBe(100);
    });
  });

  describe('getState() method', () => {
    it('should return current camera state', () => {
      const camera = new CameraManager({ x: 100, y: 200 }, { width: 800, height: 600 });
      const state = camera.getState();

      expect(state).toBeDefined();
      expect(state.currentX).toBe(100);
      expect(state.currentY).toBe(200);
    });

    it('should return read-only state', () => {
      const camera = new CameraManager({ x: 100, y: 200 }, { width: 800, height: 600 });
      const state = camera.getState();

      // TypeScript enforces Readonly, but test that it's the actual state
      expect(state.currentX).toBe(100);
    });
  });

  describe('Zoom functionality', () => {
    it('should set zoom level', () => {
      const camera = new CameraManager({ x: 100, y: 100 }, { width: 800, height: 600 });
      camera.setZoom(2.0);

      expect(camera.getState().zoom).toBe(2.0);
    });

    it('should clamp zoom to minimum 0.1x', () => {
      const camera = new CameraManager({ x: 100, y: 100 }, { width: 800, height: 600 });
      camera.setZoom(0.01);

      expect(camera.getState().zoom).toBe(0.1);
    });

    it('should clamp zoom to maximum 5.0x', () => {
      const camera = new CameraManager({ x: 100, y: 100 }, { width: 800, height: 600 });
      camera.setZoom(10.0);

      expect(camera.getState().zoom).toBe(5.0);
    });

    it('should handle negative zoom (clamped to min)', () => {
      const camera = new CameraManager({ x: 100, y: 100 }, { width: 800, height: 600 });
      camera.setZoom(-1.0);

      expect(camera.getState().zoom).toBe(0.1);
    });

    it('should affect viewport bounds calculation', () => {
      const camera = new CameraManager({ x: 400, y: 300 }, { width: 800, height: 600 });

      const bounds1x = camera.getViewportBounds();

      camera.setZoom(2.0);
      const bounds2x = camera.getViewportBounds();

      // With 2x zoom, visible area should be smaller
      const width1x = bounds1x.maxX - bounds1x.minX;
      const width2x = bounds2x.maxX - bounds2x.minX;
      expect(width2x).toBe(width1x / 2);
    });
  });

  describe('getViewportBounds()', () => {
    it('should calculate correct viewport bounds', () => {
      const camera = new CameraManager({ x: 400, y: 300 }, { width: 800, height: 600 });
      const bounds = camera.getViewportBounds();

      expect(bounds.minX).toBe(0); // 400 - 400
      expect(bounds.maxX).toBe(800); // 400 + 400
      expect(bounds.minY).toBe(0); // 300 - 300
      expect(bounds.maxY).toBe(600); // 300 + 300
    });

    it('should update when camera moves', () => {
      const camera = new CameraManager({ x: 400, y: 300 }, { width: 800, height: 600 });
      camera.setPosition({ x: 500, y: 400 });
      const bounds = camera.getViewportBounds();

      expect(bounds.minX).toBe(100); // 500 - 400
      expect(bounds.maxX).toBe(900); // 500 + 400
    });
  });

  describe('Camera Clamping - clampToBounds()', () => {
    describe('Maze smaller than viewport (should center)', () => {
      it('should center camera on small maze (8x10)', () => {
        const camera = new CameraManager({ x: 100, y: 100 }, { width: 800, height: 600 });
        const cellSize = 50;
        const mazeWidth = 8;
        const mazeHeight = 10;

        camera.clampToBounds(mazeWidth, mazeHeight, cellSize);
        const state = camera.getState();

        // Maze is 400x500 pixels, viewport is 800x600
        // Should center at 200x250
        expect(state.currentX).toBe(200); // mazeWidth * cellSize / 2
        expect(state.currentY).toBe(250); // mazeHeight * cellSize / 2
      });

      it('should center both current and target positions', () => {
        const camera = new CameraManager({ x: 0, y: 0 }, { width: 1000, height: 800 });
        camera.update({ x: 500, y: 500 }, 1 / 60);

        camera.clampToBounds(10, 10, 50); // 500x500 maze
        const state = camera.getState();

        // Both positions should be centered
        expect(state.currentX).toBe(250);
        expect(state.targetX).toBe(250);
        expect(state.currentY).toBe(250);
        expect(state.targetY).toBe(250);
      });
    });

    describe('Maze larger than viewport (should prevent empty space)', () => {
      it('should clamp camera to prevent showing empty space (30x40 maze)', () => {
        const camera = new CameraManager({ x: 50, y: 50 }, { width: 800, height: 600 });
        const cellSize = 50;
        const mazeWidth = 30;
        const mazeHeight = 40;

        camera.clampToBounds(mazeWidth, mazeHeight, cellSize);
        const state = camera.getState();

        // Camera should be clamped to valid range
        // minX = viewportWidth/2 = 400, maxX = 1500 - 400 = 1100
        expect(state.currentX).toBeGreaterThanOrEqual(400);
        expect(state.currentX).toBeLessThanOrEqual(1100);
      });

      it('should clamp camera at left edge', () => {
        const camera = new CameraManager({ x: 0, y: 500 }, { width: 800, height: 600 });
        camera.clampToBounds(30, 40, 50);
        const state = camera.getState();

        // Should be clamped to minimum X (viewport half width)
        expect(state.currentX).toBe(400);
      });

      it('should clamp camera at right edge', () => {
        const camera = new CameraManager({ x: 2000, y: 500 }, { width: 800, height: 600 });
        camera.clampToBounds(30, 40, 50);
        const state = camera.getState();

        // Should be clamped to maximum X (mazeWidth - viewport half width)
        // 30 * 50 - 400 = 1100
        expect(state.currentX).toBe(1100);
      });

      it('should clamp camera at top edge', () => {
        const camera = new CameraManager({ x: 500, y: 0 }, { width: 800, height: 600 });
        camera.clampToBounds(30, 40, 50);
        const state = camera.getState();

        // Should be clamped to minimum Y
        expect(state.currentY).toBe(300);
      });

      it('should clamp camera at bottom edge', () => {
        const camera = new CameraManager({ x: 500, y: 3000 }, { width: 800, height: 600 });
        camera.clampToBounds(30, 40, 50);
        const state = camera.getState();

        // Should be clamped to maximum Y
        // 40 * 50 - 300 = 1700
        expect(state.currentY).toBe(1700);
      });

      it('should handle corner cases (top-left)', () => {
        const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });
        camera.clampToBounds(30, 40, 50);
        const state = camera.getState();

        expect(state.currentX).toBe(400);
        expect(state.currentY).toBe(300);
      });

      it('should handle corner cases (bottom-right)', () => {
        const camera = new CameraManager({ x: 5000, y: 5000 }, { width: 800, height: 600 });
        camera.clampToBounds(30, 40, 50);
        const state = camera.getState();

        expect(state.currentX).toBe(1100); // 1500 - 400
        expect(state.currentY).toBe(1700); // 2000 - 300
      });
    });

    describe('Different maze sizes', () => {
      it('should handle 50x50 maze (worst case large)', () => {
        const camera = new CameraManager({ x: 1000, y: 1000 }, { width: 800, height: 600 });
        camera.clampToBounds(50, 50, 50);
        const state = camera.getState();

        // Maze is 2500x2500, viewport is 800x600
        // Valid range: X[400, 2100], Y[300, 2200]
        expect(state.currentX).toBeGreaterThanOrEqual(400);
        expect(state.currentX).toBeLessThanOrEqual(2100);
        expect(state.currentY).toBeGreaterThanOrEqual(300);
        expect(state.currentY).toBeLessThanOrEqual(2200);
      });

      it('should handle zoom affecting bounds', () => {
        const camera = new CameraManager({ x: 400, y: 300 }, { width: 800, height: 600 });
        camera.setZoom(2.0);
        camera.clampToBounds(20, 20, 50);
        const state = camera.getState();

        // With 2x zoom, effective viewport is smaller, so more of maze is visible
        // This means clamping bounds are tighter
        expect(state.currentX).toBeGreaterThanOrEqual(200); // 400/2
        expect(state.currentY).toBeGreaterThanOrEqual(150); // 300/2
      });
    });

    describe('Edge cases', () => {
      it('should handle exactly matching viewport size', () => {
        const camera = new CameraManager({ x: 400, y: 300 }, { width: 800, height: 600 });
        camera.clampToBounds(16, 12, 50); // Exactly 800x600
        const state = camera.getState();

        // Should center when sizes match
        expect(state.currentX).toBe(400);
        expect(state.currentY).toBe(300);
      });

      it('should handle 1x1 maze (minimum)', () => {
        const camera = new CameraManager({ x: 100, y: 100 }, { width: 800, height: 600 });
        camera.clampToBounds(1, 1, 50);
        const state = camera.getState();

        // Should center on tiny maze
        expect(state.currentX).toBe(25);
        expect(state.currentY).toBe(25);
      });
    });
  });

  describe('setViewportSize()', () => {
    it('should update viewport dimensions', () => {
      const camera = new CameraManager({ x: 100, y: 100 }, { width: 800, height: 600 });
      camera.setViewportSize(1024, 768);

      const state = camera.getState();
      expect(state.viewportWidth).toBe(1024);
      expect(state.viewportHeight).toBe(768);
    });

    it('should affect viewport bounds immediately', () => {
      const camera = new CameraManager({ x: 400, y: 300 }, { width: 800, height: 600 });
      const bounds1 = camera.getViewportBounds();

      camera.setViewportSize(1600, 1200);
      const bounds2 = camera.getViewportBounds();

      expect(bounds2.maxX - bounds2.minX).toBe((bounds1.maxX - bounds1.minX) * 2);
    });
  });
});

describe('ViewportUtils', () => {
  describe('getVisibleCellBounds()', () => {
    it('should calculate visible cells with default buffer', () => {
      const cameraState: CameraState = {
        currentX: 250,
        currentY: 250,
        targetX: 250,
        targetY: 250,
        viewportWidth: 500,
        viewportHeight: 500,
        zoom: 1.0,
        smoothing: 0.85,
      };
      const cellSize = 50;

      const bounds = getVisibleCellBounds(cameraState, cellSize);

      // Viewport covers pixels 0-500, which is cells 0-10
      // With buffer of 2, should be -2 to 12
      expect(bounds.minX).toBe(-2);
      expect(bounds.maxX).toBe(12);
      expect(bounds.minY).toBe(-2);
      expect(bounds.maxY).toBe(12);
    });

    it('should handle custom buffer size (0 cells)', () => {
      const cameraState: CameraState = {
        currentX: 250,
        currentY: 250,
        targetX: 250,
        targetY: 250,
        viewportWidth: 500,
        viewportHeight: 500,
        zoom: 1.0,
        smoothing: 0.85,
      };
      const cellSize = 50;

      const bounds = getVisibleCellBounds(cameraState, cellSize, 0);

      expect(bounds.minX).toBe(0);
      expect(bounds.maxX).toBe(10);
    });

    it('should handle custom buffer size (5 cells)', () => {
      const cameraState: CameraState = {
        currentX: 250,
        currentY: 250,
        targetX: 250,
        targetY: 250,
        viewportWidth: 500,
        viewportHeight: 500,
        zoom: 1.0,
        smoothing: 0.85,
      };
      const cellSize = 50;

      const bounds = getVisibleCellBounds(cameraState, cellSize, 5);

      expect(bounds.minX).toBe(-5);
      expect(bounds.maxX).toBe(15);
    });

    it('should handle zoom affecting visible cells', () => {
      const cameraState: CameraState = {
        currentX: 250,
        currentY: 250,
        targetX: 250,
        targetY: 250,
        viewportWidth: 500,
        viewportHeight: 500,
        zoom: 2.0,
        smoothing: 0.85,
      };
      const cellSize = 50;

      const bounds = getVisibleCellBounds(cameraState, cellSize, 0);

      // With 2x zoom, viewport shows half the area
      // Should cover fewer cells
      const cellsX = bounds.maxX - bounds.minX;
      const cellsY = bounds.maxY - bounds.minY;

      expect(cellsX).toBeLessThan(10);
      expect(cellsY).toBeLessThan(10);
    });

    it('should handle camera at different positions', () => {
      const cameraState: CameraState = {
        currentX: 1000,
        currentY: 1000,
        targetX: 1000,
        targetY: 1000,
        viewportWidth: 400,
        viewportHeight: 400,
        zoom: 1.0,
        smoothing: 0.85,
      };
      const cellSize = 50;

      const bounds = getVisibleCellBounds(cameraState, cellSize, 0);

      // Viewport covers 800-1200 pixels (cells 16-24)
      expect(bounds.minX).toBeGreaterThanOrEqual(16);
      expect(bounds.maxX).toBeLessThanOrEqual(24);
    });
  });

  describe('pixelToGrid()', () => {
    it('should convert pixel to grid coordinates', () => {
      const result = pixelToGrid(100, 150, 50);

      expect(result.x).toBe(2);
      expect(result.y).toBe(3);
    });

    it('should handle zero position', () => {
      const result = pixelToGrid(0, 0, 50);

      expect(result.x).toBe(0);
      expect(result.y).toBe(0);
    });

    it('should floor fractional values', () => {
      const result = pixelToGrid(149, 199, 50);

      expect(result.x).toBe(2);
      expect(result.y).toBe(3);
    });

    it('should handle negative coordinates', () => {
      const result = pixelToGrid(-50, -75, 50);

      expect(result.x).toBe(-1);
      expect(result.y).toBe(-2);
    });

    it('should be accurate for large coordinates', () => {
      const result = pixelToGrid(5000, 7500, 50);

      expect(result.x).toBe(100);
      expect(result.y).toBe(150);
    });
  });

  describe('gridToPixel()', () => {
    it('should convert grid to pixel coordinates (center)', () => {
      const result = gridToPixel(2, 3, 50);

      expect(result.x).toBe(125); // 2*50 + 25
      expect(result.y).toBe(175); // 3*50 + 25
    });

    it('should handle zero grid position', () => {
      const result = gridToPixel(0, 0, 50);

      expect(result.x).toBe(25);
      expect(result.y).toBe(25);
    });

    it('should handle negative grid coordinates', () => {
      const result = gridToPixel(-1, -2, 50);

      expect(result.x).toBe(-25);
      expect(result.y).toBe(-75);
    });

    it('should be inverse of pixelToGrid (approximately)', () => {
      const gridPos = pixelToGrid(250, 350, 50);
      const pixelPos = gridToPixel(gridPos.x, gridPos.y, 50);

      // pixelToGrid(250, 350) = (5, 7)
      // gridToPixel(5, 7) = (5*50+25, 7*50+25) = (275, 375)
      expect(pixelPos.x).toBe(275); // Cell 5 center
      expect(pixelPos.y).toBe(375); // Cell 7 center
    });
  });

  describe('gridToPixelTopLeft()', () => {
    it('should convert grid to top-left pixel coordinates', () => {
      const result = gridToPixelTopLeft(2, 3, 50);

      expect(result.x).toBe(100);
      expect(result.y).toBe(150);
    });

    it('should handle zero position', () => {
      const result = gridToPixelTopLeft(0, 0, 50);

      expect(result.x).toBe(0);
      expect(result.y).toBe(0);
    });

    it('should differ from gridToPixel by half cell size', () => {
      const center = gridToPixel(5, 5, 50);
      const topLeft = gridToPixelTopLeft(5, 5, 50);

      expect(center.x - topLeft.x).toBe(25);
      expect(center.y - topLeft.y).toBe(25);
    });
  });

  describe('isCellVisible()', () => {
    const bounds = {
      minX: 5,
      maxX: 15,
      minY: 10,
      maxY: 20,
    };

    it('should return true for cell inside bounds', () => {
      expect(isCellVisible(10, 15, bounds)).toBe(true);
    });

    it('should return true for cell at min boundary', () => {
      expect(isCellVisible(5, 10, bounds)).toBe(true);
    });

    it('should return true for cell at max boundary', () => {
      expect(isCellVisible(15, 20, bounds)).toBe(true);
    });

    it('should return false for cell outside bounds (left)', () => {
      expect(isCellVisible(4, 15, bounds)).toBe(false);
    });

    it('should return false for cell outside bounds (right)', () => {
      expect(isCellVisible(16, 15, bounds)).toBe(false);
    });

    it('should return false for cell outside bounds (top)', () => {
      expect(isCellVisible(10, 9, bounds)).toBe(false);
    });

    it('should return false for cell outside bounds (bottom)', () => {
      expect(isCellVisible(10, 21, bounds)).toBe(false);
    });
  });

  describe('lerp()', () => {
    it('should interpolate at factor=0', () => {
      expect(lerp(0, 100, 0)).toBe(0);
    });

    it('should interpolate at factor=1', () => {
      expect(lerp(0, 100, 1)).toBe(100);
    });

    it('should interpolate at factor=0.5', () => {
      expect(lerp(0, 100, 0.5)).toBe(50);
    });

    it('should handle negative values', () => {
      expect(lerp(-100, 100, 0.5)).toBe(0);
    });

    it('should handle factor > 1 (extrapolation)', () => {
      expect(lerp(0, 100, 1.5)).toBe(150);
    });

    it('should handle factor < 0 (extrapolation)', () => {
      expect(lerp(0, 100, -0.5)).toBe(-50);
    });

    it('should be accurate for fractional values', () => {
      expect(lerp(10, 20, 0.25)).toBeCloseTo(12.5, 5);
    });
  });

  describe('worldToScreen()', () => {
    const camera: CameraState = {
      currentX: 400,
      currentY: 300,
      targetX: 400,
      targetY: 300,
      viewportWidth: 800,
      viewportHeight: 600,
      zoom: 1.0,
      smoothing: 0.85,
    };

    it('should convert world position to screen position', () => {
      const result = worldToScreen(400, 300, camera);

      // Camera center should be at screen center
      expect(result.x).toBe(400);
      expect(result.y).toBe(300);
    });

    it('should handle position offset from camera', () => {
      const result = worldToScreen(500, 400, camera);

      // 100 pixels right and down from camera
      expect(result.x).toBe(500);
      expect(result.y).toBe(400);
    });

    it('should handle zoom = 2.0', () => {
      const zoomedCamera = { ...camera, zoom: 2.0 };
      const result = worldToScreen(500, 400, zoomedCamera);

      // With 2x zoom, objects appear larger
      expect(result.x).toBe(600); // (500-400)*2 + 400
      expect(result.y).toBe(500); // (400-300)*2 + 300
    });
  });

  describe('screenToWorld()', () => {
    const camera: CameraState = {
      currentX: 400,
      currentY: 300,
      targetX: 400,
      targetY: 300,
      viewportWidth: 800,
      viewportHeight: 600,
      zoom: 1.0,
      smoothing: 0.85,
    };

    it('should convert screen position to world position', () => {
      const result = screenToWorld(400, 300, camera);

      // Screen center maps to camera position
      expect(result.x).toBe(400);
      expect(result.y).toBe(300);
    });

    it('should be inverse of worldToScreen', () => {
      const worldPos = { x: 500, y: 400 };
      const screenPos = worldToScreen(worldPos.x, worldPos.y, camera);
      const backToWorld = screenToWorld(screenPos.x, screenPos.y, camera);

      expect(backToWorld.x).toBeCloseTo(worldPos.x, 5);
      expect(backToWorld.y).toBeCloseTo(worldPos.y, 5);
    });

    it('should handle zoom correctly', () => {
      const zoomedCamera = { ...camera, zoom: 2.0 };
      const result = screenToWorld(600, 500, zoomedCamera);

      expect(result.x).toBe(500);
      expect(result.y).toBe(400);
    });
  });

  describe('distance()', () => {
    it('should calculate distance between two points', () => {
      const pos1 = { x: 0, y: 0 };
      const pos2 = { x: 3, y: 4 };

      expect(distance(pos1, pos2)).toBe(5);
    });

    it('should return 0 for same position', () => {
      const pos = { x: 100, y: 200 };

      expect(distance(pos, pos)).toBe(0);
    });

    it('should handle negative coordinates', () => {
      const pos1 = { x: -3, y: -4 };
      const pos2 = { x: 0, y: 0 };

      expect(distance(pos1, pos2)).toBe(5);
    });

    it('should be symmetric', () => {
      const pos1 = { x: 10, y: 20 };
      const pos2 = { x: 50, y: 80 };

      expect(distance(pos1, pos2)).toBe(distance(pos2, pos1));
    });
  });

  describe('clamp()', () => {
    it('should clamp value below min', () => {
      expect(clamp(5, 10, 20)).toBe(10);
    });

    it('should clamp value above max', () => {
      expect(clamp(25, 10, 20)).toBe(20);
    });

    it('should not clamp value in range', () => {
      expect(clamp(15, 10, 20)).toBe(15);
    });

    it('should handle value at min boundary', () => {
      expect(clamp(10, 10, 20)).toBe(10);
    });

    it('should handle value at max boundary', () => {
      expect(clamp(20, 10, 20)).toBe(20);
    });

    it('should handle negative ranges', () => {
      expect(clamp(-5, -10, -1)).toBe(-5);
      expect(clamp(-15, -10, -1)).toBe(-10);
      expect(clamp(0, -10, -1)).toBe(-1);
    });
  });
});

describe('Performance Tests', () => {
  it('CameraManager.update() should execute in <1ms', () => {
    const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });

    const iterations = 1000;
    const start = performance.now();

    for (let i = 0; i < iterations; i++) {
      camera.update({ x: i, y: i }, 1 / 60);
    }

    const end = performance.now();
    const avgTime = (end - start) / iterations;

    expect(avgTime).toBeLessThan(1);
  });

  it('getVisibleCellBounds() should execute in <1ms', () => {
    const cameraState: CameraState = {
      currentX: 500,
      currentY: 500,
      targetX: 500,
      targetY: 500,
      viewportWidth: 800,
      viewportHeight: 600,
      zoom: 1.0,
      smoothing: 0.85,
    };

    const iterations = 1000;
    const start = performance.now();

    for (let i = 0; i < iterations; i++) {
      getVisibleCellBounds(cameraState, 50, 2);
    }

    const end = performance.now();
    const avgTime = (end - start) / iterations;

    expect(avgTime).toBeLessThan(1);
  });

  it('should handle 50x50 maze efficiently', () => {
    const camera = new CameraManager({ x: 1250, y: 1250 }, { width: 800, height: 600 });

    const start = performance.now();

    // Simulate 60 frames with clamping
    for (let i = 0; i < 60; i++) {
      camera.update({ x: 1250 + i * 10, y: 1250 + i * 10 }, 1 / 60);
      camera.clampToBounds(50, 50, 50);
    }

    const end = performance.now();
    const totalTime = end - start;

    // 60 frames should complete in well under 16ms (60fps budget)
    expect(totalTime).toBeLessThan(16);
  });
});
