/**
 * RoomCodeDisplay Component
 *
 * Displays the party room code in a large, readable format.
 * Shows QR code for easy joining (placeholder for now).
 */

import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../../utils/constants';

interface RoomCodeDisplayProps {
  code: string;
  showQR?: boolean;
}

const RoomCodeDisplay: React.FC<RoomCodeDisplayProps> = ({
  code,
  showQR = true
}) => {
  // Format code with dashes (e.g., "123456" -> "123-456")
  const formattedCode = code.match(/.{1,3}/g)?.join('-') || code;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Room Code</Text>
      <View style={styles.codeContainer}>
        <Text
          style={styles.code}
          accessible={true}
          accessibilityLabel={`Room code: ${code.split('').join(', ')}`}
          accessibilityRole="text"
        >
          {formattedCode}
        </Text>
      </View>

      {showQR && (
        <View style={styles.qrPlaceholder}>
          {/* QR Code would go here - requires react-native-qrcode-svg */}
          <Text style={styles.qrText}>QR Code</Text>
          <Text style={styles.qrSubtext}>Scan to join</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: SPACING.LG,
    backgroundColor: COLORS.BACKGROUNDS.MEDIUM,
    borderRadius: RADIUS.LG,
    borderWidth: 2,
    borderColor: COLORS.PRIMARY.ELECTRIC_BLUE,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.TEXT.SECONDARY,
    textTransform: 'uppercase',
    marginBottom: SPACING.SM,
    letterSpacing: 1,
  },
  codeContainer: {
    paddingVertical: SPACING.MD,
    paddingHorizontal: SPACING.XL,
    backgroundColor: COLORS.BACKGROUNDS.DARK,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.UI.BORDER_LIGHT,
  },
  code: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.PRIMARY.SUNSHINE_YELLOW,
    letterSpacing: 4,
    fontFamily: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
    }),
  },
  qrPlaceholder: {
    marginTop: SPACING.LG,
    width: 200,
    height: 200,
    backgroundColor: COLORS.BACKGROUNDS.LIGHT,
    borderRadius: RADIUS.MD,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.UI.BORDER_LIGHT,
  },
  qrText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT.DARK_PRIMARY,
    marginBottom: SPACING.XS,
  },
  qrSubtext: {
    fontSize: 14,
    color: COLORS.TEXT.DARK_SECONDARY,
  },
});

export default RoomCodeDisplay;
