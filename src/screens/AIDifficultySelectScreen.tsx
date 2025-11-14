/**
 * AI Difficulty Select Screen
 *
 * Choose AI difficulty for Quick Race mode.
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { COLORS, SPACING, RADIUS } from '../utils/constants';
import { AIDifficultyLevel } from '../game/ai/AIDifficulty';

type AIDifficultySelectScreenProps = NativeStackScreenProps<RootStackParamList, 'AIDifficultySelect'>;

const AIDifficultySelectScreen: React.FC<AIDifficultySelectScreenProps> = ({ navigation }) => {
  const handleSelectDifficulty = (difficulty: AIDifficultyLevel) => {
    navigation.navigate('Game', {
      mode: 'single_player',
      aiDifficulty: difficulty,
      aiEmoji: getAIEmoji(difficulty),
      player1Emoji: '😎',
    });
  };

  const getAIEmoji = (difficulty: AIDifficultyLevel): string => {
    switch (difficulty) {
      case AIDifficultyLevel.EASY: return '🤖';
      case AIDifficultyLevel.MEDIUM: return '🦾';
      case AIDifficultyLevel.HARD: return '👾';
      default: return '🤖';
    }
  };

  return (
    <LinearGradient colors={COLORS.GRADIENTS.BACKGROUND_DARK} style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Select AI Difficulty</Text>

        <TouchableOpacity style={styles.card} onPress={() => handleSelectDifficulty(AIDifficultyLevel.EASY)}>
          <Text style={styles.cardIcon}>🤖</Text>
          <Text style={styles.cardTitle}>Easy</Text>
          <Text style={styles.cardDescription}>Perfect for learning the ropes</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.card} onPress={() => handleSelectDifficulty(AIDifficultyLevel.MEDIUM)}>
          <Text style={styles.cardIcon}>🦾</Text>
          <Text style={styles.cardTitle}>Medium</Text>
          <Text style={styles.cardDescription}>A fair challenge</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.card} onPress={() => handleSelectDifficulty(AIDifficultyLevel.HARD)}>
          <Text style={styles.cardIcon}>👾</Text>
          <Text style={styles.cardTitle}>Hard</Text>
          <Text style={styles.cardDescription}>For experienced players</Text>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.LG, paddingTop: 50 },
  backButton: { marginBottom: SPACING.LG },
  backText: { fontSize: 18, color: COLORS.PRIMARY.SKY_BLUE, fontWeight: '600' },
  title: { fontSize: 32, fontWeight: 'bold', color: COLORS.TEXT.PRIMARY, marginBottom: SPACING.XL },
  card: { backgroundColor: COLORS.BACKGROUNDS.MEDIUM, padding: SPACING.LG, borderRadius: RADIUS.LG, marginBottom: SPACING.MD, alignItems: 'center' },
  cardIcon: { fontSize: 48, marginBottom: SPACING.SM },
  cardTitle: { fontSize: 24, fontWeight: 'bold', color: COLORS.TEXT.PRIMARY, marginBottom: SPACING.XS },
  cardDescription: { fontSize: 14, color: COLORS.TEXT.SECONDARY },
});

export default AIDifficultySelectScreen;
