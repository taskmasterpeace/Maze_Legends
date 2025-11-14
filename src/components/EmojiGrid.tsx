/**
 * Emoji Grid Component
 *
 * Displays a grid of emojis for selection.
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Dimensions,
} from 'react-native';

interface EmojiGridProps {
  emojis: string[];
  selectedEmoji?: string;
  onSelect: (emoji: string) => void;
  columns?: number;
}

const { width } = Dimensions.get('window');

export const EmojiGrid: React.FC<EmojiGridProps> = ({
  emojis,
  selectedEmoji,
  onSelect,
  columns = 6,
}) => {
  const renderEmoji = ({ item }: { item: string }) => {
    const isSelected = item === selectedEmoji;

    return (
      <TouchableOpacity
        style={[styles.emojiButton, isSelected && styles.emojiButtonSelected]}
        onPress={() => onSelect(item)}
        activeOpacity={0.7}
      >
        <Text style={styles.emoji}>{item}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={emojis}
        renderItem={renderEmoji}
        keyExtractor={(item, index) => `${item}-${index}`}
        numColumns={columns}
        scrollEnabled={false}
        contentContainerStyle={styles.grid}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  grid: {
    paddingVertical: 8,
  },
  emojiButton: {
    flex: 1,
    aspectRatio: 1,
    margin: 4,
    backgroundColor: '#F0F4FF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  emojiButtonSelected: {
    backgroundColor: '#E3F2FD',
    borderColor: '#4A90E2',
    borderWidth: 3,
  },
  emoji: {
    fontSize: 32,
  },
});
