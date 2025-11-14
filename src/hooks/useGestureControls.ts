/**
 * useGestureControls Hook
 *
 * Handles swipe gestures and tap-to-stop functionality for player control.
 * Uses react-native-gesture-handler for smooth, native gesture recognition.
 * Each player controls their half of the screen with isolated gesture detection.
 *
 * @example
 * const { panGestureHandler, tapGestureHandler } = useGestureControls({
 *   playerId: 1,
 *   onSwipe: (velocity) => {
 *     updatePlayerVelocity(1, velocity);
 *   },
 *   onTap: () => {
 *     stopPlayer(1);
 *   },
 *   screenHalf: 'top',
 *   sensitivity: 0.5,
 * });
 */

import { useCallback, useMemo, useRef } from 'react';
import {
  Gesture,
  type GestureType,
  type ComposedGesture,
  type GestureStateChangeEvent,
  type PanGestureHandlerEventPayload,
} from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';

/**
 * Gesture control configuration
 */
interface GestureControlConfig {
  /** Player ID (1 or 2) */
  playerId: 1 | 2;

  /** Callback when swipe gesture is detected */
  onSwipe: (velocity: { x: number; y: number }) => void;

  /** Callback when tap gesture is detected (stop) */
  onTap: () => void;

  /** Which half of screen this player controls */
  screenHalf: 'top' | 'bottom';

  /** Sensitivity multiplier for velocity (0.1 - 2.0) */
  sensitivity?: number;

  /** Minimum swipe velocity to register (default: 50) */
  minSwipeVelocity?: number;

  /** Maximum velocity magnitude (default: 15) */
  maxVelocity?: number;

  /** Enable debug logging */
  debug?: boolean;
}

/**
 * Hook return type
 */
interface UseGestureControlsReturn {
  /** Pan gesture handler for swipes */
  panGestureHandler: ReturnType<typeof Gesture.Pan>;

  /** Tap gesture handler for stopping */
  tapGestureHandler: ReturnType<typeof Gesture.Tap>;

  /** Combined gesture (Race - first to activate wins) */
  combinedGesture: ComposedGesture;
}

/**
 * Gesture constants
 */
const GESTURE_CONSTANTS = {
  MIN_SWIPE_VELOCITY: 50, // pixels per second
  MAX_VELOCITY: 15,
  DEFAULT_SENSITIVITY: 0.5,
  VELOCITY_SCALE: 0.02, // Scale gesture velocity to game velocity
  TAP_MAX_DURATION: 200, // milliseconds
  TAP_MAX_DISTANCE: 10, // pixels
} as const;

/**
 * Helper: Clamp velocity to max magnitude
 */
const clampVelocity = (
  velocity: { x: number; y: number },
  maxVel: number
): { x: number; y: number } => {
  const magnitude = Math.sqrt(velocity.x ** 2 + velocity.y ** 2);
  if (magnitude > maxVel) {
    const scale = maxVel / magnitude;
    return {
      x: velocity.x * scale,
      y: velocity.y * scale,
    };
  }
  return velocity;
};

/**
 * Helper: Convert gesture velocity to game velocity
 */
const convertGestureVelocity = (
  gestureVelocity: { x: number; y: number },
  sensitivity: number,
  maxVel: number
): { x: number; y: number } => {
  // Scale gesture velocity (which is in pixels/second) to game units
  let velocity = {
    x: gestureVelocity.x * GESTURE_CONSTANTS.VELOCITY_SCALE * sensitivity,
    y: gestureVelocity.y * GESTURE_CONSTANTS.VELOCITY_SCALE * sensitivity,
  };

  // Clamp to max velocity
  velocity = clampVelocity(velocity, maxVel);

  return velocity;
};

/**
 * Custom hook for gesture-based player controls
 */
export const useGestureControls = ({
  playerId,
  onSwipe,
  onTap,
  screenHalf,
  sensitivity = GESTURE_CONSTANTS.DEFAULT_SENSITIVITY,
  minSwipeVelocity = GESTURE_CONSTANTS.MIN_SWIPE_VELOCITY,
  maxVelocity = GESTURE_CONSTANTS.MAX_VELOCITY,
  debug = false,
}: GestureControlConfig): UseGestureControlsReturn => {
  // Track gesture state
  const gestureStartTimeRef = useRef<number>(0);
  const gestureStartPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  /**
   * Log debug info if enabled
   */
  const log = useCallback(
    (message: string, data?: any) => {
      if (debug) {
        console.log(`[Player ${playerId} Gesture]`, message, data || '');
      }
    },
    [debug, playerId]
  );

  /**
   * Handle swipe gesture with velocity
   */
  const handleSwipe = useCallback(
    (gestureVelocity: { x: number; y: number }) => {
      const magnitude = Math.sqrt(
        gestureVelocity.x ** 2 + gestureVelocity.y ** 2
      );

      // Only register swipe if velocity exceeds minimum
      if (magnitude < minSwipeVelocity) {
        log('Swipe too slow, ignoring', { magnitude, min: minSwipeVelocity });
        return;
      }

      // Convert gesture velocity to game velocity
      const gameVelocity = convertGestureVelocity(
        gestureVelocity,
        sensitivity,
        maxVelocity
      );

      log('Swipe detected', {
        gestureVelocity,
        gameVelocity,
        magnitude,
      });

      onSwipe(gameVelocity);
    },
    [onSwipe, sensitivity, maxVelocity, minSwipeVelocity, log]
  );

  /**
   * Handle tap to stop
   */
  const handleTap = useCallback(() => {
    log('Tap detected - stopping player');
    onTap();
  }, [onTap, log]);

  /**
   * Pan gesture handler for swipe detection
   */
  const panGestureHandler = useMemo(
    () =>
      Gesture.Pan()
        .onBegin((event) => {
          gestureStartTimeRef.current = Date.now();
          gestureStartPosRef.current = {
            x: event.x,
            y: event.y,
          };
          log('Pan begin', { x: event.x, y: event.y });
        })
        .onUpdate((event) => {
          // Optional: Provide live feedback during swipe
          log('Pan update', {
            translation: { x: event.translationX, y: event.translationY },
          });
        })
        .onEnd((event) => {
          const duration = Date.now() - gestureStartTimeRef.current;
          log('Pan end', {
            velocity: { x: event.velocityX, y: event.velocityY },
            duration,
          });

          // Use velocity from gesture event
          runOnJS(handleSwipe)({
            x: event.velocityX,
            y: event.velocityY,
          });
        })
        .onFinalize(() => {
          log('Pan finalized');
        }),
    [handleSwipe, log]
  );

  /**
   * Tap gesture handler for stop action
   */
  const tapGestureHandler = useMemo(
    () =>
      Gesture.Tap()
        .maxDuration(GESTURE_CONSTANTS.TAP_MAX_DURATION)
        .maxDistance(GESTURE_CONSTANTS.TAP_MAX_DISTANCE)
        .onStart(() => {
          log('Tap start');
        })
        .onEnd(() => {
          log('Tap end - triggering stop');
          runOnJS(handleTap)();
        }),
    [handleTap, log]
  );

  /**
   * Combined gesture using Race - first gesture to activate wins
   * This allows tap to override pan if it completes quickly
   */
  const combinedGesture = useMemo(
    () => Gesture.Race(tapGestureHandler, panGestureHandler),
    [tapGestureHandler, panGestureHandler]
  );

  return {
    panGestureHandler,
    tapGestureHandler,
    combinedGesture,
  };
};

/**
 * Helper hook for dual-player gesture setup
 * Configures gestures for both players with screen split
 *
 * @example
 * const { player1Gesture, player2Gesture } = useDualPlayerGestures({
 *   onPlayer1Swipe: (vel) => updatePlayerVelocity(1, vel),
 *   onPlayer1Tap: () => stopPlayer(1),
 *   onPlayer2Swipe: (vel) => updatePlayerVelocity(2, vel),
 *   onPlayer2Tap: () => stopPlayer(2),
 * });
 */
interface DualPlayerGestureConfig {
  onPlayer1Swipe: (velocity: { x: number; y: number }) => void;
  onPlayer1Tap: () => void;
  onPlayer2Swipe: (velocity: { x: number; y: number }) => void;
  onPlayer2Tap: () => void;
  sensitivity?: number;
  debug?: boolean;
}

interface UseDualPlayerGesturesReturn {
  player1Gesture: ComposedGesture;
  player2Gesture: ComposedGesture;
}

export const useDualPlayerGestures = ({
  onPlayer1Swipe,
  onPlayer1Tap,
  onPlayer2Swipe,
  onPlayer2Tap,
  sensitivity,
  debug = false,
}: DualPlayerGestureConfig): UseDualPlayerGesturesReturn => {
  const { combinedGesture: player1Gesture } = useGestureControls({
    playerId: 1,
    onSwipe: onPlayer1Swipe,
    onTap: onPlayer1Tap,
    screenHalf: 'top',
    sensitivity,
    debug,
  });

  const { combinedGesture: player2Gesture } = useGestureControls({
    playerId: 2,
    onSwipe: onPlayer2Swipe,
    onTap: onPlayer2Tap,
    screenHalf: 'bottom',
    sensitivity,
    debug,
  });

  return {
    player1Gesture,
    player2Gesture,
  };
};

/**
 * Type exports for convenience
 */
export type { GestureControlConfig, UseGestureControlsReturn };
