/**
 * Advanced Edge Case and Stress Tests for Camera System
 *
 * Tests extreme scenarios and potential bugs identified in code review
 *
 * Run with: npm test Camera.edge-cases.test.ts
 */

import { CameraManager } from '../Camera';

describe('Camera System - Advanced Edge Cases', () => {
  describe('FIXED: Smoothing = 1.0', () => {
    it('FIXED: smoothing=1.0 is clamped to 0.999 to prevent freeze', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });
      camera.setSmoothing(1.0);

      // Simulate multiple frames
      for (let i = 0; i < 100; i++) {
        camera.update({ x: 1000, y: 1000 }, 1 / 60);
      }

      const state = camera.getState();

      // FIXED: Camera moves because smoothing is clamped to 0.999
      expect(state.currentX).toBeGreaterThan(0);
      expect(state.currentY).toBeGreaterThan(0);
    });

    it('should be fixable by clamping smoothing to max 0.999', () => {
      // This test documents the fix: clamp smoothing to max 0.999 instead of 1.0
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });
      camera.setSmoothing(0.999);

      // Simulate 60 frames
      for (let i = 0; i < 60; i++) {
        camera.update({ x: 100, y: 100 }, 1 / 60);
      }

      const state = camera.getState();

      // With 0.999, camera should still move (very slowly)
      expect(state.currentX).toBeGreaterThan(0);
      expect(state.currentY).toBeGreaterThan(0);
    });
  });

  describe('DeltaTime Edge Cases', () => {
    it('should handle extremely small deltaTime (0.001ms)', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });
      camera.update({ x: 100, y: 100 }, 0.000001);
      const state = camera.getState();

      // Should barely move
      expect(state.currentX).toBeGreaterThanOrEqual(0);
      expect(state.currentX).toBeLessThan(0.1);
    });

    it('FIXED: extremely large deltaTime (>1s) is clamped/rejected', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });
      camera.update({ x: 100, y: 100 }, 10.0); // >1.0 is invalid
      const state = camera.getState();

      // FIXED: deltaTime >1.0 is rejected, camera doesn't move
      expect(state.currentX).toBe(0);
      expect(state.currentY).toBe(0);
    });

    it('should handle Infinity deltaTime (extreme edge case)', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });

      expect(() => {
        camera.update({ x: 100, y: 100 }, Infinity);
      }).not.toThrow();

      const state = camera.getState();
      // With Infinity deltaTime, Math.pow might produce NaN
      // This documents the behavior - should be handled in production
      const isValid = !isNaN(state.currentX) && !isNaN(state.currentY);
      expect(isValid || state.currentX === 0).toBe(true);
    });

    it('FIXED: NaN deltaTime is rejected without corrupting state', () => {
      const camera = new CameraManager({ x: 100, y: 100 }, { width: 800, height: 600 });

      expect(() => {
        camera.update({ x: 200, y: 200 }, NaN);
      }).not.toThrow();

      // FIXED: NaN deltaTime is rejected, camera state remains valid
      const state = camera.getState();
      expect(state.currentX).toBe(100); // Position unchanged
      expect(state.currentY).toBe(100);
      expect(isNaN(state.currentX)).toBe(false);
      expect(isNaN(state.currentY)).toBe(false);
    });
  });

  describe('Rapid Camera Movement', () => {
    it('should handle camera teleporting (large instant position change)', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });

      camera.update({ x: 10000, y: 10000 }, 1 / 60);
      const state = camera.getState();

      // Should smoothly interpolate even with large jump
      expect(state.currentX).toBeGreaterThan(0);
      expect(state.currentX).toBeLessThan(10000);
    });

    it('should handle oscillating target', () => {
      const camera = new CameraManager({ x: 100, y: 100 }, { width: 800, height: 600 });

      // Target oscillates between two positions
      for (let i = 0; i < 60; i++) {
        const targetX = i % 2 === 0 ? 0 : 200;
        const targetY = i % 2 === 0 ? 0 : 200;
        camera.update({ x: targetX, y: targetY }, 1 / 60);
      }

      const state = camera.getState();
      // Camera should settle somewhere in the middle due to smoothing
      expect(state.currentX).toBeGreaterThan(50);
      expect(state.currentX).toBeLessThan(150);
    });

    it('should handle circular target movement', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });

      // Target moves in circle
      const radius = 100;
      for (let i = 0; i < 360; i += 6) {
        const angle = (i * Math.PI) / 180;
        const targetX = radius * Math.cos(angle);
        const targetY = radius * Math.sin(angle);
        camera.update({ x: targetX, y: targetY }, 1 / 60);
      }

      const state = camera.getState();
      // Camera should lag behind and create smaller circle
      const distance = Math.sqrt(state.currentX ** 2 + state.currentY ** 2);
      expect(distance).toBeGreaterThan(0);
      expect(distance).toBeLessThan(radius);
    });
  });

  describe('Viewport Dimension Edge Cases', () => {
    it('should handle 1x1 pixel viewport', () => {
      const camera = new CameraManager({ x: 100, y: 100 }, { width: 1, height: 1 });
      const bounds = camera.getViewportBounds();

      expect(bounds.maxX - bounds.minX).toBe(1);
      expect(bounds.maxY - bounds.minY).toBe(1);
    });

    it('should handle extremely wide viewport (21:9 ultrawide)', () => {
      const camera = new CameraManager({ x: 500, y: 500 }, { width: 3440, height: 1440 });
      const bounds = camera.getViewportBounds();

      expect(bounds.maxX - bounds.minX).toBe(3440);
      expect(bounds.maxY - bounds.minY).toBe(1440);
    });

    it('should handle extremely tall viewport (portrait)', () => {
      const camera = new CameraManager({ x: 500, y: 500 }, { width: 375, height: 812 });
      const bounds = camera.getViewportBounds();

      expect(bounds.maxX - bounds.minX).toBe(375);
      expect(bounds.maxY - bounds.minY).toBe(812);
    });

    it('should handle viewport size change while camera is moving', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });

      for (let i = 0; i < 10; i++) {
        camera.update({ x: 1000, y: 1000 }, 1 / 60);
        // Resize viewport mid-movement
        camera.setViewportSize(800 + i * 10, 600 + i * 10);
      }

      const state = camera.getState();
      expect(state.viewportWidth).toBe(890);
      expect(state.viewportHeight).toBe(690);
      expect(state.currentX).toBeGreaterThan(0);
    });
  });

  describe('Zoom Edge Cases', () => {
    it('should handle zoom = 0.1 (maximum zoom out)', () => {
      const camera = new CameraManager({ x: 400, y: 300 }, { width: 800, height: 600 });
      camera.setZoom(0.1);

      const bounds = camera.getViewportBounds();
      const width = bounds.maxX - bounds.minX;
      const height = bounds.maxY - bounds.minY;

      // With 0.1x zoom, viewport shows 10x the area
      expect(width).toBe(8000);
      expect(height).toBe(6000);
    });

    it('should handle zoom = 5.0 (maximum zoom in)', () => {
      const camera = new CameraManager({ x: 400, y: 300 }, { width: 800, height: 600 });
      camera.setZoom(5.0);

      const bounds = camera.getViewportBounds();
      const width = bounds.maxX - bounds.minX;
      const height = bounds.maxY - bounds.minY;

      // With 5x zoom, viewport shows 1/5 the area
      expect(width).toBe(160);
      expect(height).toBe(120);
    });

    it('should handle zoom changes while camera is moving', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });

      for (let i = 0; i < 10; i++) {
        camera.update({ x: 1000, y: 1000 }, 1 / 60);
        camera.setZoom(1.0 + i * 0.1); // Gradually zoom in
      }

      const state = camera.getState();
      expect(state.zoom).toBeCloseTo(1.9, 5);
      expect(state.currentX).toBeGreaterThan(0);
    });

    it('should handle rapid zoom oscillation', () => {
      const camera = new CameraManager({ x: 400, y: 300 }, { width: 800, height: 600 });

      for (let i = 0; i < 60; i++) {
        const zoom = i % 2 === 0 ? 1.0 : 2.0;
        camera.setZoom(zoom);
      }

      expect(() => camera.getViewportBounds()).not.toThrow();
    });
  });

  describe('Clamping with Extreme Maze Sizes', () => {
    it('should handle extremely small maze (2x2 cells)', () => {
      const camera = new CameraManager({ x: 50, y: 50 }, { width: 800, height: 600 });
      camera.clampToBounds(2, 2, 50);
      const state = camera.getState();

      // Maze is 100x100, should center
      expect(state.currentX).toBe(50);
      expect(state.currentY).toBe(50);
    });

    it('should handle extremely large maze (1000x1000 cells)', () => {
      const camera = new CameraManager({ x: 25000, y: 25000 }, { width: 800, height: 600 });
      camera.clampToBounds(1000, 1000, 50);
      const state = camera.getState();

      // Should clamp to valid range
      expect(state.currentX).toBeGreaterThanOrEqual(400);
      expect(state.currentX).toBeLessThanOrEqual(49600);
      expect(state.currentY).toBeGreaterThanOrEqual(300);
      expect(state.currentY).toBeLessThanOrEqual(49700);
    });

    it('should handle rectangular maze (100x10 cells)', () => {
      const camera = new CameraManager({ x: 2500, y: 250 }, { width: 800, height: 600 });
      camera.clampToBounds(100, 10, 50);
      const state = camera.getState();

      // Width: 5000 pixels (clamp X), Height: 500 pixels (center Y)
      expect(state.currentX).toBeGreaterThanOrEqual(400);
      expect(state.currentX).toBeLessThanOrEqual(4600);
      expect(state.currentY).toBe(250); // Centered vertically
    });

    it('should handle rectangular maze (10x100 cells)', () => {
      const camera = new CameraManager({ x: 250, y: 2500 }, { width: 800, height: 600 });
      camera.clampToBounds(10, 100, 50);
      const state = camera.getState();

      // Width: 500 pixels (center X), Height: 5000 pixels (clamp Y)
      expect(state.currentX).toBe(250); // Centered horizontally
      expect(state.currentY).toBeGreaterThanOrEqual(300);
      expect(state.currentY).toBeLessThanOrEqual(4700);
    });
  });

  describe('Clamping with Zoom', () => {
    it('should handle clamping with maximum zoom out (0.1x)', () => {
      const camera = new CameraManager({ x: 500, y: 500 }, { width: 800, height: 600 });
      camera.setZoom(0.1);
      camera.clampToBounds(20, 20, 50);
      const state = camera.getState();

      // With 0.1x zoom, viewport shows huge area
      // Maze is 1000x1000, should center
      expect(state.currentX).toBe(500);
      expect(state.currentY).toBe(500);
    });

    it('should handle clamping with maximum zoom in (5.0x)', () => {
      const camera = new CameraManager({ x: 500, y: 500 }, { width: 800, height: 600 });
      camera.setZoom(5.0);
      camera.clampToBounds(20, 20, 50);
      const state = camera.getState();

      // With 5x zoom, viewport shows tiny area
      // More freedom to move around
      expect(state.currentX).toBeGreaterThanOrEqual(80);
      expect(state.currentX).toBeLessThanOrEqual(920);
    });

    it('should handle zoom change after clamping', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });
      camera.clampToBounds(30, 40, 50);

      // Now zoom in - bounds should change
      camera.setZoom(2.0);
      camera.clampToBounds(30, 40, 50);

      const state = camera.getState();
      expect(state.zoom).toBe(2.0);
      // Position should be adjusted for new zoom
      expect(state.currentX).toBeGreaterThanOrEqual(200);
    });
  });

  describe('Stress Tests - Continuous Operation', () => {
    it('should handle 3600 frames (1 minute at 60fps) without issues', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });

      for (let i = 0; i < 3600; i++) {
        // Simulate player walking in pattern
        const targetX = 500 + Math.sin(i / 60) * 200;
        const targetY = 500 + Math.cos(i / 60) * 200;
        camera.update({ x: targetX, y: targetY }, 1 / 60);
        camera.clampToBounds(50, 50, 50);
      }

      const state = camera.getState();
      // Should still have valid state
      expect(isNaN(state.currentX)).toBe(false);
      expect(isNaN(state.currentY)).toBe(false);
      expect(isFinite(state.currentX)).toBe(true);
      expect(isFinite(state.currentY)).toBe(true);
    });

    it('should handle random target positions (Monte Carlo test)', () => {
      const camera = new CameraManager({ x: 1250, y: 1250 }, { width: 800, height: 600 });

      for (let i = 0; i < 1000; i++) {
        const targetX = Math.random() * 2500;
        const targetY = Math.random() * 2500;
        camera.update({ x: targetX, y: targetY }, 1 / 60);
        camera.clampToBounds(50, 50, 50);
      }

      const state = camera.getState();
      expect(isNaN(state.currentX)).toBe(false);
      expect(isNaN(state.currentY)).toBe(false);
    });

    it('should handle alternating smoothing values', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });

      for (let i = 0; i < 100; i++) {
        camera.setSmoothing(i % 2 === 0 ? 0.5 : 0.9);
        camera.update({ x: 1000, y: 1000 }, 1 / 60);
      }

      const state = camera.getState();
      expect(state.currentX).toBeGreaterThan(0);
      expect(state.currentX).toBeLessThanOrEqual(1000);
    });
  });

  describe('Numerical Stability', () => {
    it('should not accumulate floating point errors over time', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });

      // Update to same target repeatedly
      for (let i = 0; i < 1000; i++) {
        camera.update({ x: 100, y: 100 }, 1 / 60);
      }

      const state = camera.getState();
      // Should converge and not drift
      expect(state.currentX).toBeGreaterThan(99.9);
      expect(state.currentX).toBeLessThan(100.1);
      expect(state.currentY).toBeGreaterThan(99.9);
      expect(state.currentY).toBeLessThan(100.1);
    });

    it('should handle very small movements without precision loss', () => {
      const camera = new CameraManager({ x: 1000, y: 1000 }, { width: 800, height: 600 });

      for (let i = 0; i < 100; i++) {
        camera.update({ x: 1000.01, y: 1000.01 }, 1 / 60);
      }

      const state = camera.getState();
      // Should be able to handle sub-pixel movements
      expect(state.currentX).toBeCloseTo(1000.01, 5);
      expect(state.currentY).toBeCloseTo(1000.01, 5);
    });
  });

  describe('Concurrent State Changes', () => {
    it('should handle position, zoom, and viewport changes in same frame', () => {
      const camera = new CameraManager({ x: 100, y: 100 }, { width: 800, height: 600 });

      camera.update({ x: 500, y: 500 }, 1 / 60);
      camera.setZoom(2.0);
      camera.setViewportSize(1024, 768);
      camera.setSmoothing(0.5);
      camera.clampToBounds(30, 40, 50);

      const state = camera.getState();
      expect(state.zoom).toBe(2.0);
      expect(state.viewportWidth).toBe(1024);
      expect(state.viewportHeight).toBe(768);
      expect(state.smoothing).toBe(0.5);
    });

    it('should handle setPosition overriding update', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });

      camera.update({ x: 1000, y: 1000 }, 1 / 60);
      camera.setPosition({ x: 500, y: 500 });

      const state = camera.getState();
      expect(state.currentX).toBe(500);
      expect(state.currentY).toBe(500);
      expect(state.targetX).toBe(500);
      expect(state.targetY).toBe(500);
    });
  });

  describe('Memory and Performance Stress', () => {
    it('should handle 10000 rapid updates without memory issues', () => {
      const camera = new CameraManager({ x: 0, y: 0 }, { width: 800, height: 600 });

      const startTime = performance.now();

      for (let i = 0; i < 10000; i++) {
        camera.update({ x: i % 1000, y: i % 1000 }, 1 / 60);
      }

      const endTime = performance.now();
      const totalTime = endTime - startTime;

      // 10000 updates should complete in reasonable time
      expect(totalTime).toBeLessThan(100); // 100ms for 10k updates
    });

    it('should not leak memory with repeated clamping', () => {
      const camera = new CameraManager({ x: 500, y: 500 }, { width: 800, height: 600 });

      for (let i = 0; i < 1000; i++) {
        camera.clampToBounds(50, 50, 50);
      }

      // Should not crash or throw
      expect(camera.getState()).toBeDefined();
    });
  });
});
