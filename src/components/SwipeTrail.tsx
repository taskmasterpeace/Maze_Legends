/**
 * SwipeTrail Component
 *
 * Displays a visual trail following the player's swipe gesture.
 * The trail shows the direction of the swipe and fades out smoothly.
 */

import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import Svg, { Path, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { COLORS } from '../utils/constants';

const AnimatedPath = Animated.createAnimatedComponent(Path);

export interface SwipeTrailPoint {
  x: number;
  y: number;
  timestamp: number;
}

interface SwipeTrailProps {
  points: SwipeTrailPoint[];
  playerId?: 1 | 2;
  strokeWidth?: number;
  fadeDuration?: number;
  maxPoints?: number;
}

/**
 * SwipeTrail shows a curved path following touch points
 * Automatically fades out after a specified duration
 */
const SwipeTrail: React.FC<SwipeTrailProps> = ({
  points,
  playerId = 1,
  strokeWidth = 3,
  fadeDuration = 500,
  maxPoints = 10,
}) => {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (points.length > 0) {
      // Reset opacity to 1 when new points are added
      opacity.setValue(1);

      // Start fade out animation
      Animated.timing(opacity, {
        toValue: 0,
        duration: fadeDuration,
        useNativeDriver: true,
      }).start();
    }
  }, [points, fadeDuration, opacity]);

  if (points.length < 2) {
    return null;
  }

  // Limit to maxPoints for performance
  const limitedPoints = points.slice(-maxPoints);

  // Create SVG path from points using quadratic bezier curves
  const pathData = limitedPoints.reduce((path, point, index) => {
    if (index === 0) {
      return `M ${point.x} ${point.y}`;
    }

    // Use quadratic bezier for smooth curves
    const prevPoint = limitedPoints[index - 1];
    const midX = (prevPoint.x + point.x) / 2;
    const midY = (prevPoint.y + point.y) / 2;

    return `${path} Q ${prevPoint.x} ${prevPoint.y} ${midX} ${midY}`;
  }, '');

  // Select gradient colors based on player ID
  const gradientColors = playerId === 1
    ? COLORS.GRADIENTS.PLAYER_1
    : COLORS.GRADIENTS.PLAYER_2;

  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <SvgLinearGradient id={`trailGradient-${playerId}`} x1="0%" y1="0%" x2="100%" y2="0%">
          {gradientColors.map((color, index) => (
            <Stop
              key={`stop-${index}`}
              offset={`${(index / (gradientColors.length - 1)) * 100}%`}
              stopColor={color}
              stopOpacity="1"
            />
          ))}
        </SvgLinearGradient>
      </Defs>
      <AnimatedPath
        d={pathData}
        stroke={`url(#trailGradient-${playerId})`}
        strokeWidth={strokeWidth}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={opacity}
      />
    </Svg>
  );
};

export default SwipeTrail;
