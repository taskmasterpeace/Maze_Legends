/**
 * Item Inventory HUD Component
 *
 * Displays player's item inventory:
 * - 3 item slots
 * - Tap to use item
 * - Cooldown indicator
 * - Empty slot indicator
 * - Category-based border colors
 *
 * @module ItemInventoryHUD
 */

import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { PlayerItemInventory } from '../../types';
import { Item } from '../../entities/Item';
import { ITEM, ITEM_CATEGORY_COLORS, ITEM_RARITY_COLORS } from '../../../utils/constants';

interface ItemInventoryHUDProps {
  playerIndex: 0 | 1;
  inventory: PlayerItemInventory;
  onUseItem: (slotIndex: number) => void;
  disabled?: boolean; // Disable during countdown, etc.
}

export const ItemInventoryHUD: React.FC<ItemInventoryHUDProps> = ({
  playerIndex,
  inventory,
  onUseItem,
  disabled = false
}) => {
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Update timer every 100ms for cooldown display
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const isCooldown = currentTime - inventory.lastUsedTime < ITEM.GLOBAL_COOLDOWN;
  const cooldownRemaining = Math.max(0, ITEM.GLOBAL_COOLDOWN - (currentTime - inventory.lastUsedTime));

  return (
    <View
      style={[
        styles.container,
        playerIndex === 0 ? styles.player1Position : styles.player2Position
      ]}
    >
      {inventory.items.map((item, slotIndex) => (
        <ItemSlot
          key={slotIndex}
          item={item}
          slotIndex={slotIndex}
          isCooldown={isCooldown}
          cooldownRemaining={cooldownRemaining}
          onPress={() => !isCooldown && !disabled && item && onUseItem(slotIndex)}
          disabled={disabled}
        />
      ))}
    </View>
  );
};

/**
 * Individual item slot
 */
interface ItemSlotProps {
  item: Item | null;
  slotIndex: number;
  isCooldown: boolean;
  cooldownRemaining: number;
  onPress: () => void;
  disabled: boolean;
}

const ItemSlot: React.FC<ItemSlotProps> = ({
  item,
  slotIndex,
  isCooldown,
  cooldownRemaining,
  onPress,
  disabled
}) => {
  const borderColor = item
    ? ITEM_CATEGORY_COLORS[item.category as keyof typeof ITEM_CATEGORY_COLORS]
    : '#666';

  const isDisabled = disabled || isCooldown || !item;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.slot,
        {
          backgroundColor: item ? 'rgba(0, 0, 0, 0.7)' : 'rgba(0, 0, 0, 0.3)',
          borderColor,
          opacity: isDisabled && item ? 0.5 : 1
        }
      ]}
      activeOpacity={0.7}
    >
      {item ? (
        <>
          {/* Item icon */}
          <Text style={styles.itemIcon}>{item.icon}</Text>

          {/* Rarity indicator (small dot) */}
          <View
            style={[
              styles.rarityDot,
              {
                backgroundColor: ITEM_RARITY_COLORS[item.rarity as keyof typeof ITEM_RARITY_COLORS]
              }
            ]}
          />

          {/* Cooldown overlay */}
          {isCooldown && (
            <View style={styles.cooldownOverlay}>
              <Text style={styles.cooldownText}>
                {Math.ceil(cooldownRemaining / 1000)}
              </Text>
            </View>
          )}
        </>
      ) : (
        <Text style={styles.emptyText}>—</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 16,
    flexDirection: 'row',
    gap: 8,
    zIndex: 100
  },
  player1Position: {
    right: 16
  },
  player2Position: {
    left: 16
  },
  slot: {
    width: 60,
    height: 60,
    borderRadius: 8,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative'
  },
  itemIcon: {
    fontSize: 32
  },
  emptyText: {
    color: '#666',
    fontSize: 24
  },
  rarityDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#FFF'
  },
  cooldownOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center'
  },
  cooldownText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold'
  }
});
