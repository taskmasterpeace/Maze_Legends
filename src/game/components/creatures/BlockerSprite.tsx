/**
 * Blocker Sprite Component
 * Orange robot with color-pulsing arms
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing } from 'react-native';
import { Blocker } from '../../entities/Creature';
import { CREATURE_COLORS } from '../../../utils/constants';

interface BlockerSpriteProps {
  creature: Blocker;
  scale?: number;
  currentTime: number;
}

export const BlockerSprite: React.FC<BlockerSpriteProps> = ({
  creature,
  scale = 1,
  currentTime,
}) => {
  const armsAnimation = useRef(new Animated.Value(0)).current;

  // Update blocker state
  creature.updateBlockState(currentTime);
  const isBlocking = creature.isBlocking();
  const progress = creature.getCycleProgress(currentTime);

  useEffect(() => {
    // Arms extend/retract animation
    Animated.timing(armsAnimation, {
      toValue: isBlocking ? 1 : 0,
      duration: 500,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: false,
    }).start();
  }, [isBlocking]);

  const size = creature.getSize() * scale;
  const bodySize = size * 0.6;

  // Color pulse: red (blocked) -> yellow (transition) -> green (open)
  const backgroundColor = armsAnimation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['#4ADE80', '#FFC300', CREATURE_COLORS.BLOCKER], // Green -> Yellow -> Orange/Red
  });

  const armWidth = armsAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [size * 0.2, size * 0.5],
  });

  return (
    <View
      style={{
        position: 'absolute',
        left: creature.worldPosition.x - size / 2,
        top: creature.worldPosition.y - size / 2,
        width: size,
        height: size,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* Left arm */}
      <Animated.View
        style={{
          position: 'absolute',
          left: 0,
          top: size / 2 - 4,
          width: armWidth,
          height: 8,
          backgroundColor,
          borderTopLeftRadius: 4,
          borderBottomLeftRadius: 4,
        }}
      />

      {/* Right arm */}
      <Animated.View
        style={{
          position: 'absolute',
          right: 0,
          top: size / 2 - 4,
          width: armWidth,
          height: 8,
          backgroundColor,
          borderTopRightRadius: 4,
          borderBottomRightRadius: 4,
        }}
      />

      {/* Body */}
      <View
        style={{
          width: bodySize,
          height: bodySize,
          borderRadius: 8,
          backgroundColor: CREATURE_COLORS.BLOCKER,
          borderWidth: 2,
          borderColor: '#FFF',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {/* Eye/indicator */}
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: isBlocking ? '#EF4444' : '#4ADE80',
          }}
        />
      </View>
    </View>
  );
};
