/**
 * AIPlayerSprite Component
 *
 * Renders the AI opponent player in single-player and campaign modes.
 * Shows the AI's emoji and name above their position.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Position } from '../types/game.types';
import { VISUAL, COLORS } from '../utils/constants';

interface AIPlayerSpriteProps {
  position: Position;
  emoji: string;
  name: string;
}

export const AIPlayerSprite: React.FC<AIPlayerSpriteProps> = ({
  position,
  emoji,
  name
}) => {
  return (
    <View style={[styles.container, {
      left: position.x - VISUAL.CELL_SIZE / 2,
      top: position.y - VISUAL.CELL_SIZE / 2
    }]}>
      <Text style={styles.emoji}>{emoji}</Text>
      <View style={styles.nameContainer}>
        <Text style={styles.name}>{name}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: VISUAL.CELL_SIZE,
    height: VISUAL.CELL_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  emoji: {
    fontSize: VISUAL.CELL_SIZE * 0.7,
    textAlign: 'center',
  },
  nameContainer: {
    position: 'absolute',
    top: -20,
    backgroundColor: COLORS.UI.OVERLAY_MEDIUM,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.PRIMARY.ELECTRIC_BLUE,
  },
  name: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
    textAlign: 'center',
  },
});

export default AIPlayerSprite;
