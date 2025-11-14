/**
 * Player Effect Overlay Component
 * Renders visual effects for creature interactions:
 * - Fog of war (darkened overlay with limited visibility)
 * - Flash effect (white screen)
 * - Stun effect (screen shake/tint)
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing } from 'react-native';
import { CreatureCollision } from '../../systems/CreatureCollision';
import { PlayerEffectType } from '../../types';

interface PlayerEffectOverlayProps {
  collisionSystem: CreatureCollision;
  playerIndex: number;
  currentTime: number;
  screenWidth: number;
  screenHeight: number;
  playerPosition?: { x: number; y: number };
  fogRadius?: number; // Radius in pixels for fog effect
}

export const PlayerEffectOverlay: React.FC<PlayerEffectOverlayProps> = ({
  collisionSystem,
  playerIndex,
  currentTime,
  screenWidth,
  screenHeight,
  playerPosition,
  fogRadius = 180, // Default fog radius
}) => {
  const flashOpacity = useRef(new Animated.Value(0)).current;
  const stunShake = useRef(new Animated.Value(0)).current;

  const isFlashing = collisionSystem.isFlashActive(playerIndex, currentTime);
  const isStunned = collisionSystem.isPlayerStunned(playerIndex, currentTime);
  const fogEffectRadius = collisionSystem.getFogEffectData(playerIndex, currentTime);

  // Flash effect animation
  useEffect(() => {
    if (isFlashing) {
      Animated.sequence([
        Animated.timing(flashOpacity, {
          toValue: 1,
          duration: 50,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(flashOpacity, {
          toValue: 0,
          duration: 250,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isFlashing]);

  // Stun shake animation
  useEffect(() => {
    if (isStunned) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(stunShake, {
            toValue: -5,
            duration: 50,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(stunShake, {
            toValue: 5,
            duration: 50,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(stunShake, {
            toValue: 0,
            duration: 50,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      stunShake.setValue(0);
    }
  }, [isStunned]);

  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: screenWidth,
        height: screenHeight,
        pointerEvents: 'none',
      }}
    >
      {/* Fog of War Effect */}
      {fogEffectRadius !== null && playerPosition && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: screenWidth,
            height: screenHeight,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
          }}
        >
          {/* Radial gradient would go here - for now, use simple circle */}
          <View
            style={{
              position: 'absolute',
              left: playerPosition.x - fogRadius,
              top: playerPosition.y - fogRadius,
              width: fogRadius * 2,
              height: fogRadius * 2,
              borderRadius: fogRadius,
              backgroundColor: 'transparent',
              shadowColor: 'transparent',
              shadowOpacity: 0,
              shadowRadius: 0,
              // Note: For true fog effect, would need react-native-linear-gradient
              // or react-native-svg with radial gradient
              // For now, we'll use a simple darkened overlay
            }}
          />
        </View>
      )}

      {/* Flash Effect */}
      <Animated.View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: screenWidth,
          height: screenHeight,
          backgroundColor: '#FFFFFF',
          opacity: flashOpacity,
        }}
      />

      {/* Stun Effect (screen tint with shake) */}
      {isStunned && (
        <Animated.View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: screenWidth,
            height: screenHeight,
            backgroundColor: 'rgba(255, 255, 0, 0.2)',
            transform: [{ translateX: stunShake }],
          }}
        />
      )}
    </View>
  );
};
