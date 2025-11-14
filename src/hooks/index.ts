/**
 * Custom Hooks Index
 * Exports all game hooks for easy importing
 */

export { useGameState } from './useGameState';
export {
  useGestureControls,
  useDualPlayerGestures,
  type GestureControlConfig,
  type UseGestureControlsReturn,
} from './useGestureControls';

// Party Mode hooks
export { useDeviceType, type DeviceTypeInfo } from './useDeviceType';
export {
  useResponsiveLayout,
  getResponsiveValue,
  getResponsiveSpacing,
  getResponsiveFontSize,
  type ResponsiveLayoutInfo,
  type Orientation,
  type ScreenSize,
} from './useResponsiveLayout';
