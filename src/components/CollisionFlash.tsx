/**
 * CollisionFlash Component
 *
 * Displays a red flash effect when the player collides with a wall.
 * Creates a pulsing visual feedback around the player.
 */

import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { COLORS } from '../utils/constants';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface CollisionFlashProps {
  x: number;
  y: number;
  isColliding: boolean;
  color?: string;
  duration?: number;
  radius?: number;
}

/**
 * CollisionFlash shows a pulsing red circle around the player
 * when a wall collision is detected
 */
const CollisionFlash: React.FC<CollisionFlashProps> = ({
  x,
  y,
  isColliding,
  color = COLORS.STATUS.DANGER,
  duration = 200,
  radius = 25,
}) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isColliding) {
      // Reset values
      opacity.setValue(0.8);
      scale.setValue(0.8);

      // Pulse animation
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1.3,
          duration,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isColliding, duration, opacity, scale]);

  if (!isColliding) {
    return null;
  }

  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      <AnimatedCircle
        cx={x}
        cy={y}
        r={radius}
        fill={color}
        opacity={opacity}
        scale={scale}
      />
    </Svg>
  );
};

export default CollisionFlash;
