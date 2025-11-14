/**
 * Campaign Levels Screen
 *
 * Display all 50 campaign levels with star ratings and progress.
 */

import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, FlatList } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { COLORS, SPACING, RADIUS } from '../utils/constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

type CampaignLevelsScreenProps = NativeStackScreenProps<RootStackParamList, 'CampaignLevels'>;

const CampaignLevelsScreen: React.FC<CampaignLevelsScreenProps> = ({ navigation }) => {
  const [progress, setProgress] = useState<any>({});

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    const data = await AsyncStorage.getItem('@campaign_progress');
    setProgress(data ? JSON.parse(data) : {});
  };

  const handleLevelSelect = (levelId: number) => {
    navigation.navigate('Game', {
      mode: 'campaign',
      campaignLevel: levelId,
      player1Emoji: '😎',
      aiEmoji: '🤖',
    });
  };

  const levels = Array.from({ length: 50 }, (_, i) => ({
    id: i + 1,
    locked: (progress.currentLevel || 1) < i + 1,
    stars: progress[`level_${i + 1}`]?.stars || 0,
  }));

  return (
    <LinearGradient colors={COLORS.GRADIENTS.BACKGROUND_DARK} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Campaign</Text>
        <View style={{ width: 60 }} />
      </View>

      <FlatList
        data={levels}
        keyExtractor={item => `level_${item.id}`}
        numColumns={5}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.levelCard, item.locked && styles.lockedCard]}
            onPress={() => !item.locked && handleLevelSelect(item.id)}
            disabled={item.locked}
          >
            <Text style={styles.levelNumber}>{item.locked ? '🔒' : item.id}</Text>
            {!item.locked && item.stars > 0 && (
              <Text style={styles.stars}>{'⭐'.repeat(item.stars)}</Text>
            )}
          </TouchableOpacity>
        )}
      />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.LG, paddingTop: 50 },
  backText: { fontSize: 18, color: COLORS.PRIMARY.SKY_BLUE, fontWeight: '600' },
  title: { fontSize: 28, fontWeight: 'bold', color: COLORS.TEXT.PRIMARY },
  grid: { padding: SPACING.MD },
  levelCard: { flex: 1, aspectRatio: 1, backgroundColor: COLORS.BACKGROUNDS.MEDIUM, margin: 4, borderRadius: RADIUS.MD, justifyContent: 'center', alignItems: 'center', minWidth: 60 },
  lockedCard: { opacity: 0.5 },
  levelNumber: { fontSize: 20, fontWeight: 'bold', color: COLORS.TEXT.PRIMARY },
  stars: { fontSize: 12, marginTop: 4 },
});

export default CampaignLevelsScreen;
