/**
 * Active Effect Overlay Component
 *
 * Renders visual overlays for active item effects:
 * - Shield: Bubble around player
 * - Fog Cloud: Dark overlay
 * - Speed Boost: Speed lines
 * - Ghost Form: Semi-transparent player
 * - Map Reveal: Solution path highlight
 * - Etc.
 *
 * @module ActiveEffectOverlay
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Easing } from 'react-native';
import { ItemActiveEffect, Position } from '../../types';

interface ActiveEffectOverlayProps {
  effect: ItemActiveEffect;
  playerIndex: 0 | 1;
  playerPosition?: Position; // For position-based effects
}

export const ActiveEffectOverlay: React.FC<ActiveEffectOverlayProps> = ({
  effect,
  playerIndex,
  playerPosition
}) => {
  switch (effect.type) {
    case 'shield':
      return <ShieldEffect playerPosition={playerPosition} />;

    case 'fog_cloud':
      return <FogEffect />;

    case 'speed_boost':
      return <SpeedBoostEffect playerPosition={playerPosition} />;

    case 'torch':
      return <TorchEffect playerIndex={playerIndex} />;

    case 'ghost_form':
      return <GhostFormEffect />;

    default:
      return null;
  }
};

/**
 * Shield Bubble Effect
 */
interface ShieldEffectProps {
  playerPosition?: Position;
}

const ShieldEffect: React.FC<ShieldEffectProps> = ({ playerPosition }) => {
  const pulse = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        }),
        Animated.timing(pulse, {
          toValue: 0.8,
          duration: 600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        })
      ])
    ).start();
  }, []);

  if (!playerPosition) return null;

  return (
    <Animated.View
      style={[
        styles.shield,
        {
          left: playerPosition.x - 30,
          top: playerPosition.y - 30,
          opacity: pulse
        }
      ]}
    />
  );
};

/**
 * Fog Cloud Effect
 */
const FogEffect: React.FC = () => {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade in
    Animated.timing(opacity, {
      toValue: 0.5,
      duration: 500,
      useNativeDriver: true
    }).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.fogOverlay,
        { opacity }
      ]}
    />
  );
};

/**
 * Speed Boost Effect
 */
interface SpeedBoostEffectProps {
  playerPosition?: Position;
}

const SpeedBoostEffect: React.FC<SpeedBoostEffectProps> = ({ playerPosition }) => {
  const sparkle = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(sparkle, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true
        }),
        Animated.timing(sparkle, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true
        })
      ])
    ).start();
  }, []);

  if (!playerPosition) return null;

  return (
    <Animated.View
      style={[
        styles.speedLines,
        {
          left: playerPosition.x - 40,
          top: playerPosition.y - 40,
          opacity: sparkle
        }
      ]}
    >
      {/* Speed line indicators */}
      <View style={styles.speedLine} />
      <View style={[styles.speedLine, { top: 10 }]} />
      <View style={[styles.speedLine, { top: 20 }]} />
    </Animated.View>
  );
};

/**
 * Torch Effect (increased visibility indicator)
 */
interface TorchEffectProps {
  playerIndex: 0 | 1;
}

const TorchEffect: React.FC<TorchEffectProps> = ({ playerIndex }) => {
  // This is primarily a visual cue - actual fog removal happens in rendering
  return (
    <View
      style={[
        styles.torchIndicator,
        playerIndex === 0 ? { right: 80 } : { left: 80 }
      ]}
    >
      {/* Torch icon indicator in corner */}
    </View>
  );
};

/**
 * Ghost Form Effect
 */
const GhostFormEffect: React.FC = () => {
  const opacity = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 800,
          useNativeDriver: true
        }),
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true
        })
      ])
    ).start();
  }, []);

  return null; // Player sprite itself should be semi-transparent
};

const styles = StyleSheet.create({
  shield: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: '#4ECDC4',
    backgroundColor: 'rgba(78, 205, 196, 0.2)'
  },
  fogOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    pointerEvents: 'none'
  },
  speedLines: {
    position: 'absolute',
    width: 80,
    height: 80
  },
  speedLine: {
    position: 'absolute',
    left: 0,
    width: 30,
    height: 2,
    backgroundColor: '#FFD93D',
    borderRadius: 1
  },
  torchIndicator: {
    position: 'absolute',
    bottom: 80,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center'
  }
});

/**
 * Temporary Wall Sprite (for Wall Trap item)
 */
interface TemporaryWallSpriteProps {
  position: Position;
  expiresAt: number;
}

export const TemporaryWallSprite: React.FC<TemporaryWallSpriteProps> = ({
  position,
  expiresAt
}) => {
  const opacity = useRef(new Animated.Value(1)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.1,
          duration: 500,
          useNativeDriver: true
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true
        })
      ])
    ).start();

    // Fade out before expiring
    const timeLeft = expiresAt - Date.now();
    if (timeLeft < 1000) {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true
      }).start();
    }
  }, [expiresAt]);

  return (
    <Animated.View
      style={[
        styles.temporaryWall,
        {
          left: position.x * 30, // Assuming 30px cell size
          top: position.y * 30,
          opacity,
          transform: [{ scale: pulse }]
        }
      ]}
    />
  );
};

const temporaryWallStyles = StyleSheet.create({
  temporaryWall: {
    position: 'absolute',
    width: 30,
    height: 30,
    backgroundColor: '#E67E22',
    borderWidth: 2,
    borderColor: '#D35400',
    borderRadius: 4
  }
});

// Merge styles
Object.assign(styles, temporaryWallStyles);
