/**
 * Key Sprite Component
 *
 * Renders key with:
 * - Colored circle (player-colored)
 * - Key icon (🔑)
 * - Vertical bob animation
 * - Sparkle particles (rotating)
 * - Glow effect
 *
 * Performance: Optimized with React.memo and useNativeDriver
 *
 * @module KeySprite
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing, StyleSheet, Text } from 'react-native';
import { Key, KeyType } from '../../entities/Key';
import { KEYGATE, COLORS } from '../../../utils/constants';

interface KeySpriteProps {
  keyData: Key;
}

export const KeySprite: React.FC<KeySpriteProps> = React.memo(({ keyData }) => {
  const bobOffset = useRef(new Animated.Value(0)).current;
  const sparkleRotation = useRef(new Animated.Value(0)).current;

  // Don't render collected keys
  if (keyData.collected) {
    return null;
  }

  const keyColor = keyData.color === 'coral' ? COLORS.PLAYERS.PLAYER_1 : COLORS.PLAYERS.PLAYER_2;

  // Bob animation
  useEffect(() => {
    const bobAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(bobOffset, {
          toValue: -KEYGATE.KEY_BOB_AMPLITUDE,
          duration: KEYGATE.KEY_BOB_PERIOD / 2,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(bobOffset, {
          toValue: KEYGATE.KEY_BOB_AMPLITUDE,
          duration: KEYGATE.KEY_BOB_PERIOD / 2,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    bobAnimation.start();

    return () => bobAnimation.stop();
  }, []);

  // Sparkle rotation animation
  useEffect(() => {
    const sparkleAnimation = Animated.loop(
      Animated.timing(sparkleRotation, {
        toValue: 1,
        duration: KEYGATE.SPARKLE_ROTATION_PERIOD,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    sparkleAnimation.start();

    return () => sparkleAnimation.stop();
  }, []);

  const rotation = sparkleRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          left: keyData.worldPosition.x - KEYGATE.KEY_SIZE / 2,
          top: keyData.worldPosition.y - KEYGATE.KEY_SIZE / 2,
          transform: [{ translateY: bobOffset }],
        },
      ]}
    >
      {/* Glow effect */}
      <View
        style={[
          styles.glow,
          {
            width: KEYGATE.KEY_GLOW_RADIUS,
            height: KEYGATE.KEY_GLOW_RADIUS,
            borderRadius: KEYGATE.KEY_GLOW_RADIUS / 2,
            backgroundColor: keyColor,
          },
        ]}
      />

      {/* Key body */}
      <View
        style={[
          styles.keyBody,
          {
            width: KEYGATE.KEY_SIZE,
            height: KEYGATE.KEY_SIZE,
            borderRadius: KEYGATE.KEY_SIZE / 2,
            backgroundColor: keyColor,
          },
        ]}
      >
        <Text style={styles.keyIcon}>{keyData.getIcon()}</Text>
      </View>

      {/* Sequence label (A or B) */}
      {(keyData.type === KeyType.SEQUENCE_A || keyData.type === KeyType.SEQUENCE_B) && (
        <View style={styles.labelContainer}>
          <Text style={styles.label}>{keyData.type === KeyType.SEQUENCE_A ? 'A' : 'B'}</Text>
        </View>
      )}

      {/* Sparkle particles */}
      <Animated.View
        style={[
          styles.sparkleContainer,
          {
            width: KEYGATE.KEY_SIZE,
            height: KEYGATE.KEY_SIZE,
            transform: [{ rotate: rotation }],
          },
        ]}
      >
        {[0, 90, 180, 270].map((angle, i) => {
          const rad = (angle * Math.PI) / 180;
          const distance = 12; // pixels from center

          return (
            <View
              key={i}
              style={[
                styles.sparkle,
                {
                  top: KEYGATE.KEY_SIZE / 2 + Math.sin(rad) * distance - 1,
                  left: KEYGATE.KEY_SIZE / 2 + Math.cos(rad) * distance - 1,
                },
              ]}
            />
          );
        })}
      </Animated.View>
    </Animated.View>
  );
});

KeySprite.displayName = 'KeySprite';

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
  },
  glow: {
    position: 'absolute',
    opacity: 0.3,
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 4,
  },
  keyBody: {
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  keyIcon: {
    fontSize: 12,
  },
  labelContainer: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderWidth: 1,
    borderColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFF',
  },
  sparkleContainer: {
    position: 'absolute',
  },
  sparkle: {
    position: 'absolute',
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#FFF',
    shadowColor: '#FFF',
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 2,
  },
});
