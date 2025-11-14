/**
 * Theme Preview Component
 *
 * Displays a preview and selection for maze themes.
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import type { Theme } from '../game/progression/Unlockables';

interface ThemePreviewProps {
  themes: Theme[];
  selectedTheme: string;
  onSelect: (themeId: string) => void;
}

export const ThemePreview: React.FC<ThemePreviewProps> = ({
  themes,
  selectedTheme,
  onSelect,
}) => {
  const renderTheme = (theme: Theme) => {
    const isSelected = theme.id === selectedTheme;
    const isLocked = !theme.unlocked;

    return (
      <TouchableOpacity
        key={theme.id}
        style={[
          styles.themeCard,
          isSelected && styles.themeCardSelected,
          isLocked && styles.themeCardLocked,
        ]}
        onPress={() => !isLocked && onSelect(theme.id)}
        activeOpacity={isLocked ? 1 : 0.7}
        disabled={isLocked}
      >
        {/* Color Preview */}
        <View style={styles.colorPreview}>
          <View
            style={[
              styles.colorBlock,
              { backgroundColor: theme.primaryColor || '#4A90E2' },
            ]}
          />
          <View
            style={[
              styles.colorBlock,
              { backgroundColor: theme.secondaryColor || '#E8F4F8' },
            ]}
          />
        </View>

        {isLocked && <Text style={styles.lockIcon}>🔒</Text>}

        <Text style={[styles.themeName, isLocked && styles.lockedText]}>
          {theme.name}
        </Text>
        <Text style={[styles.themeDescription, isLocked && styles.lockedText]}>
          {theme.description}
        </Text>
        {isLocked && (
          <Text style={styles.levelRequirement}>Level {theme.level}</Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {themes.map(renderTheme)}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  themeCard: {
    width: 180,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 6,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  themeCardSelected: {
    borderColor: '#4A90E2',
    borderWidth: 3,
    backgroundColor: '#E3F2FD',
  },
  themeCardLocked: {
    opacity: 0.6,
    backgroundColor: '#F5F5F5',
  },
  colorPreview: {
    flexDirection: 'row',
    height: 60,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 12,
  },
  colorBlock: {
    flex: 1,
  },
  lockIcon: {
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 8,
  },
  themeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  themeDescription: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
  lockedText: {
    color: '#999',
  },
  levelRequirement: {
    fontSize: 11,
    color: '#FF6B6B',
    fontWeight: 'bold',
    marginTop: 8,
  },
});
