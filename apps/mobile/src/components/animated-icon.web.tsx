import { StyleSheet, View } from 'react-native';

import { AivoColors } from '@/constants/aivo-theme';

export function AnimatedSplashOverlay() {
  return null;
}

export function AnimatedIcon() {
  return (
    <View style={styles.iconContainer}>
      <View style={styles.logoBox}>
        <View style={styles.logoMark} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 128,
    height: 128,
  },
  logoBox: {
    width: 80,
    height: 80,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AivoColors.surfaceVariant,
    backgroundColor: AivoColors.surfaceLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoMark: {
    width: 0,
    height: 0,
    borderLeftWidth: 22,
    borderRightWidth: 22,
    borderBottomWidth: 44,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: AivoColors.primaryContainer,
  },
});
