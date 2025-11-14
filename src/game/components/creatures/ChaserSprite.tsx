/**
 * Chaser Sprite Component
 * Purple ghost with bobbing animation and eyes
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing } from 'react-native';
import { Chaser } from '../../entities/Creature';
import { CREATURE_COLORS } from '../../../utils/constants';

interface ChaserSpriteProps {
  creature: Chaser;
  scale?: number;
}

export const ChaserSprite: React.FC<ChaserSpriteProps> = ({ creature, scale = 1 }) => {
  const bobAnimation = useRef(new Animated.Value(0)).current;
  const glowAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Bob animation (2s loop, ±3px vertical)
    Animated.loop(
      Animated.sequence([
        Animated.timing(bobAnimation, {
          toValue: -3,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(bobAnimation, {
          toValue: 3,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Glow pulse (1.5s loop)
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnimation, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(glowAnimation, {
          toValue: 0,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, []);

  const size = creature.getSize() * scale;
  const isActive = creature.state === 'active';

  const shadowOpacity = glowAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: isActive ? [0.6, 0.9] : [0.4, 0.6],
  });

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: creature.worldPosition.x - size / 2,
        top: creature.worldPosition.y - size / 2,
        transform: [{ translateY: bobAnimation }],
      }}
    >
      <Animated.View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: CREATURE_COLORS.CHASER,
          shadowColor: CREATURE_COLORS.CHASER,
          shadowOpacity,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 0 },
          justifyContent: 'center',
          alignItems: 'center',
          elevation: 8,
        }}
      >
        {/* Eyes */}
        <View style={{ flexDirection: 'row', gap: 4, marginTop: -2 }}>
          <View
            style={{
              width: 4,
              height: 4,
              borderRadius: 2,
              backgroundColor: '#FFF',
            }}
          />
          <View
            style={{
              width: 4,
              height: 4,
              borderRadius: 2,
              backgroundColor: '#FFF',
            }}
          />
        </View>

        {/* Active indicator (smaller mouth) */}
        {isActive && (
          <View
            style={{
              width: 8,
              height: 3,
              borderBottomLeftRadius: 4,
              borderBottomRightRadius: 4,
              backgroundColor: '#FFF',
              marginTop: 2,
            }}
          />
        )}
      </Animated.View>
    </Animated.View>
  );
};
