/**
 * Time Trial Select Screen
 *
 * Choose maze size for time trial mode.
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { COLORS, SPACING, RADIUS } from '../utils/constants';
import { Difficulty } from '../types/game.types';

type TimeTrialSelectScreenProps = NativeStackScreenProps<RootStackParamList, 'TimeTrialSelect'>;

const TimeTrialSelectScreen: React.FC<TimeTrialSelectScreenProps> = ({ navigation }) => {
  const handleSelectSize = (size: number, difficulty: Difficulty) => {
    navigation.navigate('Game', {
      mode: 'time_trial',
      timeTrialSize: size,
      difficulty,
      player1Emoji: '😎',
    });
  };

  const sizes = [
    { size: 10, difficulty: Difficulty.Easy, label: '10x10', subtitle: 'Quick trial' },
    { size: 15, difficulty: Difficulty.Medium, label: '15x15', subtitle: 'Standard' },
    { size: 20, difficulty: Difficulty.Medium, label: '20x20', subtitle: 'Challenging' },
    { size: 25, difficulty: Difficulty.Hard, label: '25x25', subtitle: 'Expert' },
    { size: 30, difficulty: Difficulty.Hard, label: '30x30', subtitle: 'Master' },
  ];

  return (
    <LinearGradient colors={COLORS.GRADIENTS.BACKGROUND_DARK} style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Select Maze Size</Text>

        {sizes.map(({ size, difficulty, label, subtitle }) => (
          <TouchableOpacity key={size} style={styles.card} onPress={() => handleSelectSize(size, difficulty)}>
            <Text style={styles.cardTitle}>{label}</Text>
            <Text style={styles.cardDescription}>{subtitle}</Text>
          </TouchableOpacity>
        ))}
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
  card: { backgroundColor: COLORS.BACKGROUNDS.MEDIUM, padding: SPACING.LG, borderRadius: RADIUS.LG, marginBottom: SPACING.MD },
  cardTitle: { fontSize: 24, fontWeight: 'bold', color: COLORS.TEXT.PRIMARY, marginBottom: SPACING.XS },
  cardDescription: { fontSize: 14, color: COLORS.TEXT.SECONDARY },
});

export default TimeTrialSelectScreen;
