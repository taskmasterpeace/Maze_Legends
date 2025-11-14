/**
 * useResponsiveLayout Hook
 *
 * Provides responsive layout information for both portrait and landscape orientations.
 * Handles screen size changes and orientation changes.
 */

import { useState, useEffect } from 'react';
import { Dimensions, ScaledSize } from 'react-native';

export type Orientation = 'portrait' | 'landscape';
export type ScreenSize = 'small' | 'medium' | 'large' | 'xlarge';

export interface ResponsiveLayoutInfo {
  width: number;
  height: number;
  orientation: Orientation;
  isPortrait: boolean;
  isLandscape: boolean;
  screenSize: ScreenSize;
  isSmallScreen: boolean;
  isMediumScreen: boolean;
  isLargeScreen: boolean;
  isXLargeScreen: boolean;
  scale: number;
  fontScale: number;
}

/**
 * Breakpoints for screen sizes (based on shortest dimension)
 */
const BREAKPOINTS = {
  small: 320,   // iPhone SE
  medium: 375,  // iPhone 8, X, 11 Pro
  large: 414,   // iPhone 11, 12, 13
  xlarge: 768,  // iPad mini and larger
};

/**
 * Hook to get responsive layout information
 */
export const useResponsiveLayout = (): ResponsiveLayoutInfo => {
  const [layout, setLayout] = useState<ResponsiveLayoutInfo>(() =>
    calculateLayout(Dimensions.get('window'))
  );

  useEffect(() => {
    const subscription = Dimensions.addEventListener(
      'change',
      ({ window }: { window: ScaledSize }) => {
        setLayout(calculateLayout(window));
      }
    );

    return () => subscription?.remove();
  }, []);

  return layout;
};

/**
 * Calculate layout information from dimensions
 */
function calculateLayout(window: ScaledSize): ResponsiveLayoutInfo {
  const { width, height, scale, fontScale } = window;

  // Determine orientation
  const orientation: Orientation = width > height ? 'landscape' : 'portrait';
  const isPortrait = orientation === 'portrait';
  const isLandscape = orientation === 'landscape';

  // Use shortest dimension for breakpoint calculation
  const shortestDimension = Math.min(width, height);

  // Determine screen size
  let screenSize: ScreenSize;
  if (shortestDimension >= BREAKPOINTS.xlarge) {
    screenSize = 'xlarge';
  } else if (shortestDimension >= BREAKPOINTS.large) {
    screenSize = 'large';
  } else if (shortestDimension >= BREAKPOINTS.medium) {
    screenSize = 'medium';
  } else {
    screenSize = 'small';
  }

  return {
    width,
    height,
    orientation,
    isPortrait,
    isLandscape,
    screenSize,
    isSmallScreen: screenSize === 'small',
    isMediumScreen: screenSize === 'medium',
    isLargeScreen: screenSize === 'large',
    isXLargeScreen: screenSize === 'xlarge',
    scale,
    fontScale,
  };
}

/**
 * Helper to get responsive value based on screen size
 * Usage: getResponsiveValue({ small: 10, medium: 15, large: 20, xlarge: 30 }, screenSize)
 */
export function getResponsiveValue<T>(
  values: { small?: T; medium?: T; large?: T; xlarge?: T },
  screenSize: ScreenSize,
  fallback: T
): T {
  return values[screenSize] ?? fallback;
}

/**
 * Helper to get spacing value based on screen size
 */
export function getResponsiveSpacing(
  baseSpacing: number,
  screenSize: ScreenSize
): number {
  const multipliers = {
    small: 0.8,
    medium: 1,
    large: 1.2,
    xlarge: 1.5,
  };

  return Math.round(baseSpacing * multipliers[screenSize]);
}

/**
 * Helper to get font size based on screen size
 */
export function getResponsiveFontSize(
  baseFontSize: number,
  screenSize: ScreenSize
): number {
  const multipliers = {
    small: 0.9,
    medium: 1,
    large: 1.1,
    xlarge: 1.3,
  };

  return Math.round(baseFontSize * multipliers[screenSize]);
}

export default useResponsiveLayout;
