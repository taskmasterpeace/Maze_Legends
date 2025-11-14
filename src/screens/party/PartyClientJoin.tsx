/**
 * PartyClientJoin
 *
 * iPhone join screen.
 * Supports both portrait and landscape orientations.
 * Players enter room code and name to join a party.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { ResponsiveContainer } from '../../components/party';
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';
import { COLORS, SPACING, RADIUS, AVAILABLE_EMOJIS } from '../../utils/constants';
import { EmojiGrid } from '../../components/EmojiGrid';

type PartyClientJoinProps = NativeStackScreenProps<
  RootStackParamList,
  'PartyClientJoin'
>;

const PartyClientJoin: React.FC<PartyClientJoinProps> = ({ navigation }) => {
  const layout = useResponsiveLayout();
  const [roomCode, setRoomCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('😎');
  const [error, setError] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);

  const handleJoin = async () => {
    // Validate inputs
    if (!playerName.trim()) {
      setError('Please enter your name');
      return;
    }

    if (roomCode.length !== 6) {
      setError('Room code must be 6 digits');
      return;
    }

    setError('');
    setIsConnecting(true);

    try {
      // TODO: Connect to server
      // TODO: Join room with code
      // TODO: Send player info (name, emoji)

      // Simulate connection delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Navigate to waiting room
      navigation.navigate('PartyClientWaiting', {
        roomCode,
        playerName,
        emoji: selectedEmoji,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to join party');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleScanQR = () => {
    // TODO: Implement QR code scanning
    Alert.alert('QR Scanner', 'QR code scanning coming soon!');
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleCodeChange = (text: string) => {
    // Only allow numbers, max 6 digits
    const filtered = text.replace(/[^0-9]/g, '').slice(0, 6);
    setRoomCode(filtered);
    if (error) setError('');
  };

  const handleNameChange = (text: string) => {
    // Max 20 characters
    const filtered = text.slice(0, 20);
    setPlayerName(filtered);
    if (error) setError('');
  };

  const canJoin = playerName.trim().length > 0 && roomCode.length === 6 && !isConnecting;

  return (
    <ResponsiveContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            layout.isLandscape && styles.scrollContentLandscape,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={handleBack}
              style={styles.backButton}
              accessible={true}
              accessibilityLabel="Go back"
              accessibilityRole="button"
            >
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Join Party</Text>
            <View style={styles.backButton} />
          </View>

          {/* Player Name Input */}
          <View style={styles.inputSection}>
            <Text style={styles.label}>Your Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your name"
              placeholderTextColor={COLORS.TEXT.TERTIARY}
              value={playerName}
              onChangeText={handleNameChange}
              maxLength={20}
              autoCapitalize="words"
              returnKeyType="next"
              accessible={true}
              accessibilityLabel="Player name"
              accessibilityHint="Enter your name for the party"
            />
          </View>

          {/* Emoji Selection */}
          <View style={styles.inputSection}>
            <Text style={styles.label}>Choose Your Emoji</Text>
            <EmojiGrid
              selectedEmoji={selectedEmoji}
              onSelect={setSelectedEmoji}
              availableEmojis={AVAILABLE_EMOJIS}
            />
          </View>

          {/* Room Code Input */}
          <View style={styles.inputSection}>
            <Text style={styles.label}>Room Code</Text>
            <TextInput
              style={[styles.input, styles.codeInput]}
              placeholder="000000"
              placeholderTextColor={COLORS.TEXT.TERTIARY}
              value={roomCode}
              onChangeText={handleCodeChange}
              keyboardType="number-pad"
              maxLength={6}
              returnKeyType="done"
              onSubmitEditing={handleJoin}
              accessible={true}
              accessibilityLabel="Room code"
              accessibilityHint="Enter the 6-digit room code from the host"
            />
            <Text style={styles.helperText}>
              Get the code from your host (iPad)
            </Text>
          </View>

          {/* Error Message */}
          {error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          ) : null}

          {/* Join Button */}
          <TouchableOpacity
            onPress={handleJoin}
            disabled={!canJoin}
            accessible={true}
            accessibilityLabel="Join party button"
            accessibilityRole="button"
            accessibilityState={{ disabled: !canJoin }}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={
                canJoin
                  ? COLORS.GRADIENTS.BUTTON_SUCCESS
                  : [COLORS.UI.BORDER_LIGHT, COLORS.UI.BORDER_DARK]
              }
              style={[styles.joinButton, !canJoin && styles.joinButtonDisabled]}
            >
              <Text style={styles.joinButtonText}>
                {isConnecting ? 'Connecting...' : 'Join Game'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Alternative: QR Code */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            onPress={handleScanQR}
            style={styles.qrButton}
            accessible={true}
            accessibilityLabel="Scan QR code"
            accessibilityRole="button"
            activeOpacity={0.7}
          >
            <View style={styles.qrIconContainer}>
              <Text style={styles.qrIcon}>📷</Text>
            </View>
            <Text style={styles.qrButtonText}>Scan QR Code</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </ResponsiveContainer>
  );
};

const styles = StyleSheet.create({
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.XXL,
  },
  scrollContentLandscape: {
    paddingBottom: SPACING.XL,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.XL,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 28,
    color: COLORS.PRIMARY.SKY_BLUE,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.ELECTRIC_BLUE,
  },
  inputSection: {
    marginBottom: SPACING.XL,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.TEXT.PRIMARY,
    marginBottom: SPACING.SM,
  },
  input: {
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    borderWidth: 2,
    borderColor: COLORS.UI.BORDER_LIGHT,
    borderRadius: RADIUS.MD,
    padding: SPACING.MD,
    fontSize: 18,
    color: COLORS.TEXT.PRIMARY,
  },
  codeInput: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 8,
    fontFamily: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
    }),
  },
  helperText: {
    fontSize: 13,
    color: COLORS.TEXT.SECONDARY,
    marginTop: SPACING.SM,
    textAlign: 'center',
  },
  errorContainer: {
    backgroundColor: COLORS.STATUS.DANGER + '20',
    borderWidth: 1,
    borderColor: COLORS.STATUS.DANGER,
    borderRadius: RADIUS.MD,
    padding: SPACING.MD,
    marginBottom: SPACING.LG,
  },
  errorText: {
    fontSize: 14,
    color: COLORS.STATUS.DANGER,
    textAlign: 'center',
    fontWeight: '600',
  },
  joinButton: {
    padding: SPACING.LG,
    borderRadius: RADIUS.LG,
    alignItems: 'center',
    marginBottom: SPACING.LG,
  },
  joinButtonDisabled: {
    opacity: 0.5,
  },
  joinButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.LG,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.UI.BORDER_LIGHT,
  },
  dividerText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.TEXT.SECONDARY,
    marginHorizontal: SPACING.MD,
  },
  qrButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.LG,
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    borderRadius: RADIUS.LG,
    borderWidth: 2,
    borderColor: COLORS.UI.BORDER_LIGHT,
  },
  qrIconContainer: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.MD,
    backgroundColor: COLORS.PRIMARY.SKY_BLUE + '40',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.MD,
  },
  qrIcon: {
    fontSize: 24,
  },
  qrButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.TEXT.PRIMARY,
  },
});

export default PartyClientJoin;
