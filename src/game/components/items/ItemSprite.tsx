/**
 * Item Sprite Component
 *
 * Renders items in the world with:
 * - Floating animation
 * - Glow effect (rarity-based color)
 * - Mystery box indicator
 * - Icon display
 *
 * @module ItemSprite
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing, Text, StyleSheet } from 'react-native';
import { ItemSpawn } from '../../types';
import { ITEM_RARITY_COLORS, ITEM } from '../../../utils/constants';

interface ItemSpriteProps {
  spawn: ItemSpawn;
  icon?: string; // Override icon (e.g., for mystery box)
}

export const ItemSprite: React.FC<ItemSpriteProps> = ({ spawn, icon }) => {
  const float = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0.6)).current;
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Float animation (up and down)
    Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: -ITEM.FLOAT_AMPLITUDE,
          duration: ITEM.FLOAT_PERIOD / 2,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        }),
        Animated.timing(float, {
          toValue: ITEM.FLOAT_AMPLITUDE,
          duration: ITEM.FLOAT_PERIOD / 2,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        })
      ])
    ).start();

    // Glow pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        }),
        Animated.timing(glow, {
          toValue: 0.6,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        })
      ])
    ).start();

    // Rotation (for mystery boxes)
    if (spawn.mysteryBox) {
      Animated.loop(
        Animated.timing(rotation, {
          toValue: 360,
          duration: 3000,
          easing: Easing.linear,
          useNativeDriver: true
        })
      ).start();
    }
  }, [spawn.mysteryBox]);

  if (!spawn.isActive) return null;

  const rarityColor = ITEM_RARITY_COLORS[spawn.rarity as keyof typeof ITEM_RARITY_COLORS] || ITEM_RARITY_COLORS.common;
  const displayIcon = icon || (spawn.mysteryBox ? '❓' : getItemIcon(spawn.itemType));

  return (
    <Animated.View
      style={[
        styles.container,
        {
          left: spawn.worldPosition.x - ITEM.ITEM_SIZE / 2,
          top: spawn.worldPosition.y - ITEM.ITEM_SIZE / 2,
          transform: [{ translateY: float }]
        }
      ]}
    >
      {/* Glow effect */}
      <Animated.View
        style={[
          styles.glow,
          {
            backgroundColor: rarityColor,
            opacity: glow.interpolate({
              inputRange: [0.6, 1],
              outputRange: [0.3, 0.6]
            }),
            shadowColor: rarityColor
          }
        ]}
      />

      {/* Item container */}
      <Animated.View
        style={[
          styles.itemContainer,
          {
            backgroundColor: rarityColor,
            transform: spawn.mysteryBox
              ? [{ rotate: rotation.interpolate({
                  inputRange: [0, 360],
                  outputRange: ['0deg', '360deg']
                }) }]
              : []
          }
        ]}
      >
        <Text style={styles.icon}>{displayIcon}</Text>
      </Animated.View>

      {/* Epic star indicator */}
      {spawn.rarity === 'epic' && !spawn.mysteryBox && (
        <View style={styles.epicStar}>
          <Text style={styles.starText}>★</Text>
        </View>
      )}

      {/* Mystery box sparkles */}
      {spawn.mysteryBox && (
        <View style={styles.sparkleContainer}>
          <Text style={styles.sparkle}>✨</Text>
        </View>
      )}
    </Animated.View>
  );
};

/**
 * Get icon emoji for item type
 */
function getItemIcon(itemType: string): string {
  const icons: Record<string, string> = {
    shield_bubble: '🛡️',
    speed_boost: '⚡',
    torch_of_sight: '🔦',
    ghost_form: '👻',
    heal_potion: '💊',
    wall_trap: '🧱',
    fog_cloud: '☁️',
    creature_summon: '🦇',
    compass_scramble: '🧭',
    swap_positions: '🔄',
    key_magnet: '🧲',
    teleport_forward: '✨',
    map_reveal: '🗺️'
  };
  return icons[itemType] || '❓';
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: ITEM.ITEM_SIZE,
    height: ITEM.ITEM_SIZE,
    alignItems: 'center',
    justifyContent: 'center'
  },
  glow: {
    position: 'absolute',
    width: ITEM.GLOW_RADIUS,
    height: ITEM.GLOW_RADIUS,
    borderRadius: ITEM.GLOW_RADIUS / 2,
    shadowOpacity: 0.8,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 }
  },
  itemContainer: {
    width: ITEM.ITEM_SIZE,
    height: ITEM.ITEM_SIZE,
    borderRadius: ITEM.ITEM_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF'
  },
  icon: {
    fontSize: 18
  },
  epicStar: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center'
  },
  starText: {
    fontSize: 10,
    color: '#000'
  },
  sparkleContainer: {
    position: 'absolute',
    top: -10,
    left: -10
  },
  sparkle: {
    fontSize: 14
  }
});
