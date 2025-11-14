/**
 * Flasher Sprite Component
 * Yellow lightning bug with warning pulse
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing } from 'react-native';
import { Flasher } from '../../entities/Creature';
import { CREATURE_COLORS } from '../../../utils/constants';

interface FlasherSpriteProps {
  creature: Flasher;
  scale?: number;
  currentTime: number;
}

export const FlasherSprite: React.FC<FlasherSpriteProps> = ({
  creature,
  scale = 1,
  currentTime,
}) => {
  const pulseAnimation = useRef(new Animated.Value(0)).current;
  const glowAnimation = useRef(new Animated.Value(0)).current;

  const isWarning = creature.isWarning(currentTime);

  useEffect(() => {
    if (isWarning) {
      // Rapid pulse during warning
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnimation, {
            toValue: 1,
            duration: 150,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnimation, {
            toValue: 0,
            duration: 150,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Intense glow during warning
      Animated.timing(glowAnimation, {
        toValue: 1,
        duration: 200,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }).start();
    } else {
      // Normal gentle pulse
      pulseAnimation.setValue(0);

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

      Animated.timing(glowAnimation, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }).start();
    }
  }, [isWarning]);

  const size = creature.getSize() * scale;

  const scaleValue = pulseAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: isWarning ? [1, 1.3] : [1, 1.1],
  });

  const shadowRadius = glowAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [6, 16],
  });

  const shadowOpacity = glowAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 0.9],
  });

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: creature.worldPosition.x - size / 2,
        top: creature.worldPosition.y - size / 2,
        transform: [{ scale: scaleValue }],
      }}
    >
      <Animated.View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: CREATURE_COLORS.FLASHER,
          shadowColor: CREATURE_COLORS.FLASHER,
          shadowOpacity,
          shadowRadius,
          shadowOffset: { width: 0, height: 0 },
          elevation: 8,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {/* Lightning bolt icon */}
        <View
          style={{
            width: size * 0.4,
            height: size * 0.6,
            backgroundColor: 'transparent',
          }}
        >
          {/* Simple lightning bolt shape using triangles */}
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: '50%',
              width: 0,
              height: 0,
              backgroundColor: 'transparent',
              borderStyle: 'solid',
              borderLeftWidth: 4,
              borderRightWidth: 4,
              borderBottomWidth: 8,
              borderLeftColor: 'transparent',
              borderRightColor: 'transparent',
              borderBottomColor: '#FFF',
              transform: [{ translateX: -4 }],
            }}
          />
          <View
            style={{
              position: 'absolute',
              bottom: 0,
              left: '50%',
              width: 0,
              height: 0,
              backgroundColor: 'transparent',
              borderStyle: 'solid',
              borderLeftWidth: 4,
              borderRightWidth: 4,
              borderTopWidth: 8,
              borderLeftColor: 'transparent',
              borderRightColor: 'transparent',
              borderTopColor: '#FFF',
              transform: [{ translateX: -4 }],
            }}
          />
        </View>
      </Animated.View>
    </Animated.View>
  );
};
