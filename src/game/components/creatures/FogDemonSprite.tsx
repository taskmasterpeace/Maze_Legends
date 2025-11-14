/**
 * Fog Demon Sprite Component
 * Gray cloud with orbiting particles
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing } from 'react-native';
import { FogDemon } from '../../entities/Creature';
import { CREATURE_COLORS, CREATURE } from '../../../utils/constants';

interface FogDemonSpriteProps {
  creature: FogDemon;
  scale?: number;
}

export const FogDemonSprite: React.FC<FogDemonSpriteProps> = ({ creature, scale = 1 }) => {
  const rotateAnimation = useRef(new Animated.Value(0)).current;
  const pulseAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Rotation animation for orbiting particles (4s loop)
    Animated.loop(
      Animated.timing(rotateAnimation, {
        toValue: 1,
        duration: 4000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Pulse animation (2s loop)
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnimation, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnimation, {
          toValue: 0,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const size = creature.getSize() * scale;
  const orbitRadius = CREATURE.FOG_DEMON.ORBIT_RADIUS * scale;
  const particleCount = CREATURE.FOG_DEMON.PARTICLE_COUNT;

  const rotate = rotateAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const scaleValue = pulseAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.1],
  });

  // Generate particle positions
  const particles = Array.from({ length: particleCount }, (_, i) => {
    const angle = (i / particleCount) * 2 * Math.PI;
    const x = Math.cos(angle) * orbitRadius;
    const y = Math.sin(angle) * orbitRadius;
    return { x, y, key: i };
  });

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: creature.worldPosition.x - size / 2,
        top: creature.worldPosition.y - size / 2,
        width: size,
        height: size,
        transform: [{ rotate }, { scale: scaleValue }],
      }}
    >
      {/* Central cloud */}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: CREATURE_COLORS.FOG_DEMON,
          opacity: 0.8,
          shadowColor: '#000',
          shadowOpacity: 0.5,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 0 },
          elevation: 4,
        }}
      />

      {/* Orbiting particles */}
      {particles.map((particle) => (
        <View
          key={particle.key}
          style={{
            position: 'absolute',
            left: size / 2 + particle.x - 3,
            top: size / 2 + particle.y - 3,
            width: 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: CREATURE_COLORS.FOG_DEMON,
            opacity: 0.6,
          }}
        />
      ))}
    </Animated.View>
  );
};
