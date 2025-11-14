/**
 * Confetti Component
 *
 * Simple particle effect for celebrating wins.
 * Creates animated confetti pieces that fall from top to bottom.
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, Dimensions, StyleSheet } from 'react-native';
import { COLORS } from '../utils/constants';

interface ConfettiProps {
  count?: number;
  colors?: string[];
}

/**
 * Confetti creates a particle animation effect
 */
const Confetti: React.FC<ConfettiProps> = ({
  count = 30,
  colors = COLORS.CONFETTI,
}) => {
  const confettiAnims = useRef(
    Array.from({ length: count }, () => ({
      x: new Animated.Value(0),
      y: new Animated.Value(0),
      rotate: new Animated.Value(0),
      opacity: new Animated.Value(1),
    }))
  ).current;

  useEffect(() => {
    const { width, height } = Dimensions.get('window');

    confettiAnims.forEach((anim) => {
      const startX = Math.random() * width;
      const endY = height * 0.5 + Math.random() * 100; // Fall to middle of half-screen
      const endX = startX + (Math.random() - 0.5) * 150;

      Animated.parallel([
        Animated.timing(anim.x, {
          toValue: endX - startX,
          duration: 2000 + Math.random() * 1000,
          useNativeDriver: true,
        }),
        Animated.timing(anim.y, {
          toValue: endY,
          duration: 2000 + Math.random() * 1000,
          useNativeDriver: true,
        }),
        Animated.timing(anim.rotate, {
          toValue: Math.random() * 720 - 360,
          duration: 2000 + Math.random() * 1000,
          useNativeDriver: true,
        }),
        Animated.timing(anim.opacity, {
          toValue: 0,
          duration: 2000 + Math.random() * 1000,
          useNativeDriver: true,
        }),
      ]).start();
    });
  }, [confettiAnims]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {confettiAnims.map((anim, index) => {
        const { width } = Dimensions.get('window');
        const startX = (index * width) / confettiAnims.length;
        const color = colors[index % colors.length];

        return (
          <Animated.View
            key={`confetti-${index}`}
            style={[
              styles.confetti,
              {
                left: startX,
                backgroundColor: color,
                opacity: anim.opacity,
                transform: [
                  { translateX: anim.x },
                  { translateY: anim.y },
                  {
                    rotate: anim.rotate.interpolate({
                      inputRange: [-360, 360],
                      outputRange: ['-360deg', '360deg'],
                    }),
                  },
                ],
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  confetti: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 2,
    top: -20,
  },
});

export default Confetti;
