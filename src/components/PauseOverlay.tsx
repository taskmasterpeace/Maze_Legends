/**
 * PauseOverlay Component
 *
 * Displays when game is paused, with options to resume, restart, or quit.
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS } from '../utils/constants';

interface PauseOverlayProps {
  visible: boolean;
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
  onHelp?: () => void;
}

const PauseOverlay: React.FC<PauseOverlayProps> = ({
  visible,
  onResume,
  onRestart,
  onQuit,
  onHelp,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={styles.menu}>
          <Text style={styles.title}>⏸️ Paused</Text>

          <LinearGradient
            colors={COLORS.GRADIENTS.BUTTON_PRIMARY as any}
            style={styles.button}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <TouchableOpacity
              style={styles.buttonInner}
              onPress={onResume}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>▶️ Resume</Text>
            </TouchableOpacity>
          </LinearGradient>

          {onHelp && (
            <TouchableOpacity
              style={[styles.button, styles.buttonHelp]}
              onPress={onHelp}
            >
              <Text style={styles.buttonTextDark}>❓ Help</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.button, styles.buttonSecondary]}
            onPress={onRestart}
          >
            <Text style={styles.buttonTextDark}>🔄 Restart</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonDanger]}
            onPress={onQuit}
          >
            <Text style={styles.buttonText}>🏠 Quit to Menu</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: COLORS.UI.OVERLAY_DARK,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menu: {
    backgroundColor: COLORS.BACKGROUNDS.LIGHT,
    borderRadius: RADIUS.XL,
    padding: SPACING.XL,
    minWidth: 300,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.TEXT.DARK_PRIMARY,
    marginBottom: SPACING.XL,
  },
  button: {
    paddingHorizontal: SPACING.XL,
    paddingVertical: SPACING.MD,
    borderRadius: RADIUS.MD,
    width: '100%',
    marginVertical: SPACING.XS,
    alignItems: 'center',
    overflow: 'hidden',
  },
  buttonInner: {
    width: '100%',
    alignItems: 'center',
  },
  buttonSecondary: {
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
  },
  buttonDanger: {
    backgroundColor: COLORS.STATUS.DANGER,
  },
  buttonHelp: {
    backgroundColor: COLORS.PRIMARY.SUNSHINE_YELLOW,
  },
  buttonText: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.TEXT.PRIMARY,
  },
  buttonTextDark: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.TEXT.DARK_PRIMARY,
  },
});

export default PauseOverlay;
