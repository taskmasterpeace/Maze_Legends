/**
 * Gate Sprite Component
 *
 * Renders gate with:
 * - Vertical bars (player-colored)
 * - Lock icons (based on gate type)
 * - Glow effect (pulsing)
 * - Unlock animation (bars slide apart)
 *
 * Performance: Optimized with React.memo and useNativeDriver
 *
 * @module GateSprite
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing, StyleSheet, Text } from 'react-native';
import { Gate, GateType, DoubleLockGate, SequenceGate } from '../../entities/Gate';
import { KEYGATE, COLORS } from '../../../utils/constants';

interface GateSpriteProps {
  gate: Gate;
}

export const GateSprite: React.FC<GateSpriteProps> = React.memo(({ gate }) => {
  const barsPosition = useRef(new Animated.Value(0)).current;
  const glowOpacity = useRef(new Animated.Value(0.6)).current;

  // Glow pulse animation
  useEffect(() => {
    const glowAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(glowOpacity, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(glowOpacity, {
          toValue: 0.6,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    glowAnimation.start();

    return () => glowAnimation.stop();
  }, []);

  // Unlock animation
  useEffect(() => {
    if (gate.unlocking) {
      Animated.timing(barsPosition, {
        toValue: 15, // Slide 15px left/right
        duration: KEYGATE.UNLOCK_ANIMATION_DURATION,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
  }, [gate.unlocking]);

  const gateColor = gate.color === 'coral' ? COLORS.PLAYERS.PLAYER_1 : COLORS.PLAYERS.PLAYER_2;

  return (
    <View
      style={[
        styles.container,
        {
          left: gate.worldPosition.x - KEYGATE.GATE_WIDTH / 2,
          top: gate.worldPosition.y - KEYGATE.GATE_HEIGHT / 2,
          width: KEYGATE.GATE_WIDTH,
          height: KEYGATE.GATE_HEIGHT,
        },
      ]}
    >
      {/* Glow effect */}
      {gate.locked && (
        <Animated.View
          style={[
            styles.glow,
            {
              width: KEYGATE.GATE_GLOW_RADIUS,
              height: KEYGATE.GATE_GLOW_RADIUS,
              borderRadius: KEYGATE.GATE_GLOW_RADIUS / 2,
              backgroundColor: gateColor,
              opacity: glowOpacity.interpolate({
                inputRange: [0.6, 1],
                outputRange: [0.2, 0.4],
              }),
            },
          ]}
        />
      )}

      {/* Gate bars */}
      <Animated.View
        style={[
          styles.barsContainer,
          {
            transform: [
              {
                translateX: barsPosition.interpolate({
                  inputRange: [0, 15],
                  outputRange: [0, -15],
                }),
              },
            ],
          },
        ]}
      >
        {Array.from({ length: KEYGATE.GATE_BAR_COUNT }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.bar,
              {
                width: KEYGATE.GATE_BAR_WIDTH,
                height: KEYGATE.GATE_HEIGHT,
                backgroundColor: gateColor,
                opacity: gate.locked ? 0.8 : 0,
              },
            ]}
          />
        ))}
      </Animated.View>

      {/* Lock icons */}
      {gate.locked && <LockIcons gate={gate} />}
    </View>
  );
});

GateSprite.displayName = 'GateSprite';

/**
 * Lock icons based on gate type
 */
const LockIcons: React.FC<{ gate: Gate }> = ({ gate }) => {
  switch (gate.type) {
    case GateType.SIMPLE:
      return (
        <View style={styles.lockContainer}>
          <View style={styles.lock}>
            <Text style={styles.lockIcon}>🔒</Text>
          </View>
        </View>
      );

    case GateType.DOUBLE_LOCK:
      const doubleLockGate = gate as DoubleLockGate;
      return (
        <View style={styles.lockContainer}>
          {Array.from({ length: doubleLockGate.data.locksRemaining }).map((_, i) => (
            <View key={i} style={styles.lock}>
              <Text style={styles.lockIcon}>🔒</Text>
            </View>
          ))}
        </View>
      );

    case GateType.SEQUENCE:
      const sequenceGate = gate as SequenceGate;
      const state = sequenceGate.getSequenceState();
      const showShake = state.failed;

      return (
        <View style={[styles.lockContainer, showShake && styles.shake]}>
          <View style={styles.sequenceLock}>
            <Text style={styles.sequenceText}>
              {state.current.length === 0 ? '1→2' : state.current.length === 1 ? '→2' : '✓'}
            </Text>
          </View>
        </View>
      );

    default:
      return null;
  }
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  glow: {
    position: 'absolute',
  },
  barsContainer: {
    flexDirection: 'row',
    gap: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bar: {
    // Dimensions set inline
  },
  lockContainer: {
    position: 'absolute',
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lock: {
    width: 14,
    height: 14,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  lockIcon: {
    fontSize: 9,
  },
  sequenceLock: {
    width: 24,
    height: 14,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  sequenceText: {
    fontSize: 9,
    color: '#FFF',
    fontWeight: 'bold',
  },
  shake: {
    // Animation for wrong sequence
    transform: [{ translateX: 2 }],
  },
});
