/**
 * SettingsScreen Component
 *
 * Allows players to configure game preferences including sound, haptics, and Adventure Mode.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Switch,
  ScrollView,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { soundManager } from '../utils/soundManager';
import { hapticManager } from '../utils/hapticManager';
import { musicManager } from '../utils/musicManager';
import { COLORS, SPACING, RADIUS } from '../utils/constants';
import { AdventurePreset, getPresetDescription } from '../game/config/AdventureConfig';
import { AIDifficultyLevel } from '../game/ai/AIDifficulty';

type SettingsScreenProps = NativeStackScreenProps<RootStackParamList, 'Settings'>;

const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
  const [soundEnabled, setSoundEnabled] = useState(soundManager.isEnabled());
  const [soundVolume, setSoundVolume] = useState(soundManager.getVolume());
  const [musicEnabled, setMusicEnabled] = useState(musicManager.isEnabled());
  const [musicVolume, setMusicVolume] = useState(musicManager.getVolume());
  const [hapticsEnabled, setHapticsEnabled] = useState(hapticManager.isEnabled());
  const [adventureMode, setAdventureMode] = useState(false);
  const [adventurePreset, setAdventurePreset] = useState<AdventurePreset>(AdventurePreset.LITE);
  const [aiDifficulty, setAiDifficulty] = useState<AIDifficultyLevel>(AIDifficultyLevel.MEDIUM);
  const [ghostMode, setGhostMode] = useState(false);

  // Load adventure settings on mount
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      // Load adventure settings
      const adventureSaved = await AsyncStorage.getItem('@adventure_settings');
      if (adventureSaved) {
        const parsed = JSON.parse(adventureSaved);
        setAdventureMode(parsed.enabled);
        setAdventurePreset(parsed.preset);
      }

      // Load single-player settings
      const singlePlayerSaved = await AsyncStorage.getItem('@singleplayer_settings');
      if (singlePlayerSaved) {
        const parsed = JSON.parse(singlePlayerSaved);
        setAiDifficulty(parsed.aiDifficulty || AIDifficultyLevel.MEDIUM);
        setGhostMode(parsed.ghostMode || false);
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const saveAdventureSettings = async (enabled: boolean, preset: AdventurePreset) => {
    try {
      await AsyncStorage.setItem('@adventure_settings', JSON.stringify({
        enabled,
        preset
      }));
    } catch (error) {
      console.error('Failed to save adventure settings:', error);
    }
  };

  const saveSinglePlayerSettings = async (difficulty: AIDifficultyLevel, ghost: boolean) => {
    try {
      await AsyncStorage.setItem('@singleplayer_settings', JSON.stringify({
        aiDifficulty: difficulty,
        ghostMode: ghost
      }));
    } catch (error) {
      console.error('Failed to save single-player settings:', error);
    }
  };

  const handleSoundToggle = (value: boolean) => {
    setSoundEnabled(value);
    soundManager.setEnabled(value);
    if (value) {
      soundManager.playTap(); // Play a test sound
    }
  };

  const handleSoundVolumeChange = (delta: number) => {
    const newVolume = Math.max(0, Math.min(1, soundVolume + delta));
    setSoundVolume(newVolume);
    soundManager.setVolume(newVolume);
    if (soundEnabled) {
      soundManager.playTap(); // Preview new volume
    }
  };

  const handleMusicToggle = async (value: boolean) => {
    setMusicEnabled(value);
    if (value) {
      musicManager.enable();
      await musicManager.playTrack('SETTINGS', { loop: true, fadeInMs: 1000 });
    } else {
      musicManager.disable();
      await musicManager.stopCurrentTrack(1000);
    }
  };

  const handleMusicVolumeChange = (delta: number) => {
    const newVolume = Math.max(0, Math.min(1, musicVolume + delta));
    setMusicVolume(newVolume);
    musicManager.setVolume(newVolume);
  };

  const handleHapticsToggle = (value: boolean) => {
    setHapticsEnabled(value);
    hapticManager.setEnabled(value);
    if (value) {
      hapticManager.light(); // Test haptic
    }
  };

  const handleAdventureModeToggle = (value: boolean) => {
    setAdventureMode(value);
    saveAdventureSettings(value, adventurePreset);
    if (value) {
      hapticManager.light();
    }
  };

  const handlePresetChange = (preset: AdventurePreset) => {
    setAdventurePreset(preset);
    saveAdventureSettings(adventureMode, preset);
    hapticManager.light();
  };

  const handleAIDifficultyChange = (value: AIDifficultyLevel) => {
    setAiDifficulty(value);
    saveSinglePlayerSettings(value, ghostMode);
    hapticManager.light();
  };

  const handleGhostModeToggle = (value: boolean) => {
    setGhostMode(value);
    saveSinglePlayerSettings(aiDifficulty, value);
    if (value) {
      hapticManager.light();
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <LinearGradient
      colors={COLORS.GRADIENTS.BACKGROUND_DARK}
      style={styles.container}
    >
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <TouchableOpacity
            onPress={handleBack}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <Text style={styles.backButton}>← Back</Text>
          </TouchableOpacity>
        </View>

        {/* Audio Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Audio</Text>

          {/* Music Settings */}
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Background Music</Text>
              <Text style={styles.settingDescription}>
                Play music during gameplay and menus
              </Text>
            </View>
            <Switch
              value={musicEnabled}
              onValueChange={handleMusicToggle}
              trackColor={{ false: COLORS.UI.BORDER_LIGHT, true: COLORS.PRIMARY.ELECTRIC_BLUE }}
              thumbColor={musicEnabled ? COLORS.PRIMARY.SUNSHINE_YELLOW : COLORS.BACKGROUNDS.LIGHT}
              accessibilityLabel="Toggle background music"
              accessibilityRole="switch"
            />
          </View>

          {musicEnabled && (
            <View style={styles.volumeControl}>
              <Text style={styles.settingLabel}>Music Volume</Text>
              <View style={styles.volumeButtons}>
                <TouchableOpacity
                  onPress={() => handleMusicVolumeChange(-0.1)}
                  style={styles.volumeButton}
                  accessibilityLabel="Decrease music volume"
                >
                  <Text style={styles.volumeButtonText}>-</Text>
                </TouchableOpacity>
                <View style={styles.volumeBar}>
                  <View style={styles.volumeBarBackground}>
                    <View
                      style={[
                        styles.volumeBarFill,
                        { width: `${musicVolume * 100}%` }
                      ]}
                    />
                  </View>
                  <Text style={styles.volumeText}>{Math.round(musicVolume * 100)}%</Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleMusicVolumeChange(0.1)}
                  style={styles.volumeButton}
                  accessibilityLabel="Increase music volume"
                >
                  <Text style={styles.volumeButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Sound Effects Settings */}
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Sound Effects</Text>
              <Text style={styles.settingDescription}>
                Play sounds for swipes, collisions, and collections
              </Text>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={handleSoundToggle}
              trackColor={{ false: COLORS.UI.BORDER_LIGHT, true: COLORS.PRIMARY.ELECTRIC_BLUE }}
              thumbColor={soundEnabled ? COLORS.PRIMARY.SUNSHINE_YELLOW : COLORS.BACKGROUNDS.LIGHT}
              accessibilityLabel="Toggle sound effects"
              accessibilityRole="switch"
            />
          </View>

          {soundEnabled && (
            <View style={styles.volumeControl}>
              <Text style={styles.settingLabel}>SFX Volume</Text>
              <View style={styles.volumeButtons}>
                <TouchableOpacity
                  onPress={() => handleSoundVolumeChange(-0.1)}
                  style={styles.volumeButton}
                  accessibilityLabel="Decrease sound volume"
                >
                  <Text style={styles.volumeButtonText}>-</Text>
                </TouchableOpacity>
                <View style={styles.volumeBar}>
                  <View style={styles.volumeBarBackground}>
                    <View
                      style={[
                        styles.volumeBarFill,
                        { width: `${soundVolume * 100}%` }
                      ]}
                    />
                  </View>
                  <Text style={styles.volumeText}>{Math.round(soundVolume * 100)}%</Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleSoundVolumeChange(0.1)}
                  style={styles.volumeButton}
                  accessibilityLabel="Increase sound volume"
                >
                  <Text style={styles.volumeButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* Haptics Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Haptics</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Vibration Feedback</Text>
              <Text style={styles.settingDescription}>
                Feel haptic feedback during gameplay (gentle vibrations)
              </Text>
            </View>
            <Switch
              value={hapticsEnabled}
              onValueChange={handleHapticsToggle}
              trackColor={{ false: COLORS.UI.BORDER_LIGHT, true: COLORS.PRIMARY.ELECTRIC_BLUE }}
              thumbColor={hapticsEnabled ? COLORS.PRIMARY.SUNSHINE_YELLOW : COLORS.BACKGROUNDS.LIGHT}
              accessibilityLabel="Toggle haptic feedback"
              accessibilityRole="switch"
            />
          </View>

          <View style={styles.note}>
            <Text style={styles.noteIcon}>💡</Text>
            <Text style={styles.noteText}>
              Some kids are sensitive to vibrations. You can turn haptics off if needed.
            </Text>
          </View>
        </View>

        {/* Single Player Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Single Player</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Default AI Difficulty</Text>
              <Text style={styles.settingDescription}>
                Choose how challenging the AI opponent should be
              </Text>
            </View>
          </View>

          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={aiDifficulty}
              onValueChange={handleAIDifficultyChange}
              style={styles.picker}
              itemStyle={styles.pickerItem}
            >
              <Picker.Item label="Easy 🐌" value={AIDifficultyLevel.EASY} />
              <Picker.Item label="Medium 🐰" value={AIDifficultyLevel.MEDIUM} />
              <Picker.Item label="Hard 🐆" value={AIDifficultyLevel.HARD} />
              <Picker.Item label="Expert 👑" value={AIDifficultyLevel.EXPERT} />
              <Picker.Item label="Adaptive 🎯" value={AIDifficultyLevel.ADAPTIVE} />
            </Picker>
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Ghost Mode</Text>
              <Text style={styles.settingDescription}>
                Show your previous best time as a ghost in time trials
              </Text>
            </View>
            <Switch
              value={ghostMode}
              onValueChange={handleGhostModeToggle}
              trackColor={{ false: COLORS.UI.BORDER_LIGHT, true: COLORS.PRIMARY.ELECTRIC_BLUE }}
              thumbColor={ghostMode ? COLORS.PRIMARY.SUNSHINE_YELLOW : COLORS.BACKGROUNDS.LIGHT}
              accessibilityLabel="Toggle ghost mode"
              accessibilityRole="switch"
            />
          </View>
        </View>

        {/* Adventure Mode Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Adventure Mode</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Enable Adventure Mode</Text>
              <Text style={styles.settingDescription}>
                Adds creatures, keys/gates, and items to mazes for more excitement
              </Text>
            </View>
            <Switch
              value={adventureMode}
              onValueChange={handleAdventureModeToggle}
              trackColor={{ false: COLORS.UI.BORDER_LIGHT, true: COLORS.PRIMARY.ELECTRIC_BLUE }}
              thumbColor={adventureMode ? COLORS.PRIMARY.SUNSHINE_YELLOW : COLORS.BACKGROUNDS.LIGHT}
              accessibilityLabel="Toggle Adventure Mode"
              accessibilityRole="switch"
            />
          </View>

          {/* Preset Selection (only if Adventure Mode enabled) */}
          {adventureMode && (
            <>
              <Text style={styles.subSectionTitle}>Difficulty Preset</Text>

              <TouchableOpacity
                onPress={() => handlePresetChange(AdventurePreset.LITE)}
                style={[
                  styles.presetButton,
                  adventurePreset === AdventurePreset.LITE && styles.presetButtonActive
                ]}
                accessibilityLabel="Select Lite preset"
                accessibilityRole="button"
              >
                <Text style={[
                  styles.presetTitle,
                  adventurePreset === AdventurePreset.LITE && styles.presetTitleActive
                ]}>
                  LITE
                </Text>
                <Text style={[
                  styles.presetDescription,
                  adventurePreset === AdventurePreset.LITE && styles.presetDescriptionActive
                ]}>
                  {getPresetDescription(AdventurePreset.LITE)}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handlePresetChange(AdventurePreset.STANDARD)}
                style={[
                  styles.presetButton,
                  adventurePreset === AdventurePreset.STANDARD && styles.presetButtonActive
                ]}
                accessibilityLabel="Select Standard preset"
                accessibilityRole="button"
              >
                <Text style={[
                  styles.presetTitle,
                  adventurePreset === AdventurePreset.STANDARD && styles.presetTitleActive
                ]}>
                  STANDARD
                </Text>
                <Text style={[
                  styles.presetDescription,
                  adventurePreset === AdventurePreset.STANDARD && styles.presetDescriptionActive
                ]}>
                  {getPresetDescription(AdventurePreset.STANDARD)}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handlePresetChange(AdventurePreset.CHAOS)}
                style={[
                  styles.presetButton,
                  adventurePreset === AdventurePreset.CHAOS && styles.presetButtonActive
                ]}
                accessibilityLabel="Select Chaos preset"
                accessibilityRole="button"
              >
                <Text style={[
                  styles.presetTitle,
                  adventurePreset === AdventurePreset.CHAOS && styles.presetTitleActive
                ]}>
                  CHAOS
                </Text>
                <Text style={[
                  styles.presetDescription,
                  adventurePreset === AdventurePreset.CHAOS && styles.presetDescriptionActive
                ]}>
                  {getPresetDescription(AdventurePreset.CHAOS)}
                </Text>
              </TouchableOpacity>

              <View style={styles.note}>
                <Text style={styles.noteIcon}>ℹ️</Text>
                <Text style={styles.noteText}>
                  Start with "Lite" if you're new to Adventure Mode! Each preset adds more challenges.
                </Text>
              </View>
            </>
          )}
        </View>

        {/* Credits */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.creditsBox}>
            <Text style={styles.appName}>Maze Legends</Text>
            <Text style={styles.version}>Version 1.0.0</Text>
            <Text style={styles.description}>
              A split-screen maze racing game for kids and families
            </Text>
            <Text style={styles.credit}>Built with React Native</Text>
          </View>
        </View>

        {/* Tutorial & Help Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.tutorialButton, styles.halfButton]}
            onPress={() => navigation.navigate('Tutorial')}
            accessibilityLabel="View tutorial again"
            accessibilityHint="Shows how to play the game"
          >
            <Text style={styles.tutorialButtonText}>📚 Tutorial</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tutorialButton, styles.halfButton]}
            onPress={() => navigation.navigate('Help')}
            accessibilityLabel="View help guide"
            accessibilityHint="Shows game controls and tips"
          >
            <Text style={styles.tutorialButtonText}>❓ Help</Text>
          </TouchableOpacity>
        </View>
      </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: SPACING.LG,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.XL,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
  },
  backButton: {
    fontSize: 18,
    color: COLORS.PRIMARY.SKY_BLUE,
    fontWeight: '600',
  },
  section: {
    marginBottom: SPACING.XL,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
    marginBottom: 15,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    padding: SPACING.LG,
    borderRadius: RADIUS.LG,
    marginBottom: 10,
  },
  settingInfo: {
    flex: 1,
    marginRight: 15,
  },
  settingLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.TEXT.PRIMARY,
    marginBottom: 5,
  },
  settingDescription: {
    fontSize: 14,
    color: COLORS.TEXT.SECONDARY,
    lineHeight: 20,
  },
  note: {
    flexDirection: 'row',
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    padding: 15,
    borderRadius: RADIUS.MD,
    marginTop: 10,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.PRIMARY.SUNSHINE_YELLOW,
  },
  noteIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  noteText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.TEXT.SECONDARY,
    lineHeight: 20,
  },
  creditsBox: {
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    padding: 25,
    borderRadius: RADIUS.LG,
    alignItems: 'center',
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.SKY_BLUE,
    marginBottom: 5,
  },
  version: {
    fontSize: 14,
    color: COLORS.TEXT.TERTIARY,
    marginBottom: 15,
  },
  description: {
    fontSize: 16,
    color: COLORS.TEXT.SECONDARY,
    textAlign: 'center',
    marginBottom: 15,
    lineHeight: 24,
  },
  credit: {
    fontSize: 14,
    color: COLORS.TEXT.TERTIARY,
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
    marginBottom: 40,
  },
  tutorialButton: {
    backgroundColor: COLORS.PRIMARY.SKY_BLUE,
    padding: 18,
    borderRadius: 25,
    alignItems: 'center',
  },
  halfButton: {
    flex: 1,
  },
  tutorialButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.TEXT.DARK_PRIMARY,
  },
  subSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.TEXT.PRIMARY,
    marginBottom: 12,
    marginTop: 10,
  },
  presetButton: {
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    padding: 15,
    borderRadius: RADIUS.MD,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  presetButtonActive: {
    backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE,
    borderColor: COLORS.PRIMARY.SUNSHINE_YELLOW,
  },
  presetTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
    marginBottom: 4,
  },
  presetTitleActive: {
    color: '#FFFFFF',
  },
  presetDescription: {
    fontSize: 12,
    color: COLORS.TEXT.SECONDARY,
    lineHeight: 18,
  },
  presetDescriptionActive: {
    color: '#FFFFFF',
  },
  pickerContainer: {
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    borderRadius: RADIUS.MD,
    marginBottom: 15,
    overflow: 'hidden',
  },
  picker: {
    color: COLORS.TEXT.PRIMARY,
    backgroundColor: 'transparent',
  },
  pickerItem: {
    color: COLORS.TEXT.PRIMARY,
    fontSize: 16,
  },
  volumeControl: {
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    padding: SPACING.MD,
    borderRadius: RADIUS.MD,
    marginBottom: 10,
  },
  volumeButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },
  volumeButton: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.PRIMARY.SKY_BLUE,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  volumeButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.TEXT.DARK_PRIMARY,
  },
  volumeBar: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  volumeBarBackground: {
    width: '100%',
    height: 8,
    backgroundColor: COLORS.UI.BORDER_LIGHT,
    borderRadius: 4,
    overflow: 'hidden',
  },
  volumeBarFill: {
    height: '100%',
    backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE,
    borderRadius: 4,
  },
  volumeText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.TEXT.PRIMARY,
  },
});

export default SettingsScreen;
