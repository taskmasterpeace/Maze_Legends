/**
 * PartyModeSelectScreen
 *
 * Entry point for Party Mode.
 * iPad users can choose to host or join.
 * iPhone users can only join.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useDeviceType } from '../../hooks/useDeviceType';
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';
import { ResponsiveContainer } from '../../components/party';
import { COLORS, SPACING, RADIUS } from '../../utils/constants';

type PartyModeSelectScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'PartyModeSelect'
>;

const PartyModeSelectScreen: React.FC<PartyModeSelectScreenProps> = ({
  navigation
}) => {
  const { isIPad, isIPhone, deviceType } = useDeviceType();
  const layout = useResponsiveLayout();
  const [isLoading, setIsLoading] = useState(false);

  const handleHostGame = () => {
    setIsLoading(true);
    // Navigate to host lobby
    navigation.navigate('PartyHostLobby');
  };

  const handleJoinGame = () => {
    setIsLoading(true);
    // Navigate to join screen
    navigation.navigate('PartyClientJoin');
  };

  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <ResponsiveContainer>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          layout.isLandscape && styles.scrollContentLandscape
        ]}
        showsVerticalScrollIndicator={false}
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
          <Text style={styles.title}>Party Mode</Text>
          <View style={styles.backButton} />
        </View>

        {/* Device Info */}
        <View style={styles.deviceInfo}>
          <Text style={styles.deviceIcon}>
            {isIPad ? '📱' : '📱'}
          </Text>
          <Text style={styles.deviceText}>
            {isIPad ? 'iPad' : 'iPhone'} detected
          </Text>
        </View>

        {/* Description */}
        <View style={styles.description}>
          <Text style={styles.descriptionTitle}>
            {isIPad ? 'Host or Join a Party' : 'Join a Party'}
          </Text>
          <Text style={styles.descriptionText}>
            {isIPad
              ? 'As the host, you control game settings and display the full maze. Or join another iPad host.'
              : 'Connect to an iPad host and race against other players in real-time!'}
          </Text>
        </View>

        {/* Mode Selection */}
        <View style={styles.modeContainer}>
          {/* iPad: Show both host and join */}
          {isIPad && (
            <>
              <TouchableOpacity
                onPress={handleHostGame}
                disabled={isLoading}
                accessible={true}
                accessibilityLabel="Host game"
                accessibilityRole="button"
                accessibilityHint="Start a new party game as the host"
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={COLORS.GRADIENTS.BUTTON_PRIMARY}
                  style={styles.modeButton}
                >
                  <View style={styles.modeIconContainer}>
                    <Text style={styles.modeIcon}>👑</Text>
                  </View>
                  <View style={styles.modeTextContainer}>
                    <Text style={styles.modeTitle}>Host Game</Text>
                    <Text style={styles.modeSubtitle}>
                      Create room & invite friends
                    </Text>
                  </View>
                  <Text style={styles.arrow}>→</Text>
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>OR</Text>
                <View style={styles.dividerLine} />
              </View>
            </>
          )}

          {/* Both iPad and iPhone: Join option */}
          <TouchableOpacity
            onPress={handleJoinGame}
            disabled={isLoading}
            accessible={true}
            accessibilityLabel="Join game"
            accessibilityRole="button"
            accessibilityHint="Join an existing party game"
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={COLORS.GRADIENTS.BUTTON_SUCCESS}
              style={styles.modeButton}
            >
              <View style={styles.modeIconContainer}>
                <Text style={styles.modeIcon}>🎉</Text>
              </View>
              <View style={styles.modeTextContainer}>
                <Text style={styles.modeTitle}>Join Party</Text>
                <Text style={styles.modeSubtitle}>
                  Enter room code to join
                </Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* How it Works */}
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>How Party Mode Works</Text>
          <View style={styles.infoSteps}>
            <View style={styles.infoStep}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>
              <Text style={styles.stepText}>
                {isIPad
                  ? 'Host creates a room and shares the code'
                  : 'Get the room code from the host (iPad)'}
              </Text>
            </View>
            <View style={styles.infoStep}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>
              <Text style={styles.stepText}>
                {isIPad
                  ? 'Wait for players to join (2-8 players)'
                  : 'Enter the code and choose your emoji'}
              </Text>
            </View>
            <View style={styles.infoStep}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>3</Text>
              </View>
              <Text style={styles.stepText}>
                {isIPad
                  ? 'Configure settings and start the race'
                  : 'Wait in lobby and mark yourself ready'}
              </Text>
            </View>
            <View style={styles.infoStep}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>4</Text>
              </View>
              <Text style={styles.stepText}>
                Race to the finish! First to complete wins!
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </ResponsiveContainer>
  );
};

const styles = StyleSheet.create({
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
    textAlign: 'center',
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.MD,
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    borderRadius: RADIUS.LG,
    marginBottom: SPACING.XL,
  },
  deviceIcon: {
    fontSize: 32,
    marginRight: SPACING.SM,
  },
  deviceText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.TEXT.PRIMARY,
  },
  description: {
    marginBottom: SPACING.XL,
    padding: SPACING.LG,
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    borderRadius: RADIUS.LG,
    borderWidth: 1,
    borderColor: COLORS.UI.BORDER_LIGHT,
  },
  descriptionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.SKY_BLUE,
    marginBottom: SPACING.SM,
  },
  descriptionText: {
    fontSize: 16,
    color: COLORS.TEXT.SECONDARY,
    lineHeight: 24,
  },
  modeContainer: {
    marginBottom: SPACING.XL,
  },
  modeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.LG,
    borderRadius: RADIUS.LG,
    marginBottom: SPACING.MD,
    minHeight: 100,
  },
  modeIconContainer: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: RADIUS.MD,
    marginRight: SPACING.MD,
  },
  modeIcon: {
    fontSize: 36,
  },
  modeTextContainer: {
    flex: 1,
  },
  modeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
    marginBottom: SPACING.XXS,
  },
  modeSubtitle: {
    fontSize: 14,
    color: COLORS.TEXT.PRIMARY,
    opacity: 0.9,
  },
  arrow: {
    fontSize: 32,
    color: COLORS.TEXT.PRIMARY,
    opacity: 0.7,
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
  infoSection: {
    padding: SPACING.LG,
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    borderRadius: RADIUS.LG,
    borderWidth: 1,
    borderColor: COLORS.UI.BORDER_LIGHT,
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.SUNSHINE_YELLOW,
    marginBottom: SPACING.MD,
  },
  infoSteps: {
    gap: SPACING.MD,
  },
  infoStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.ROUND,
    backgroundColor: COLORS.PRIMARY.ELECTRIC_BLUE,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.MD,
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.TEXT.PRIMARY,
  },
  stepText: {
    flex: 1,
    fontSize: 15,
    color: COLORS.TEXT.SECONDARY,
    lineHeight: 22,
  },
});

export default PartyModeSelectScreen;
