import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedIcon } from '@/components/animated-icon';
import { AivoColors } from '@/constants/aivo-theme';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <AnimatedIcon />
        <Text style={styles.title}>Welcome to AIVO</Text>
        <Text style={styles.subtitle}>
          Personalized fitness, nutrition, and AI wellness.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: AivoColors.surface,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 16,
  },
  title: {
    fontFamily: 'Manrope',
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    color: AivoColors.onSurface,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: AivoColors.onSurfaceVariant,
    textAlign: 'center',
    maxWidth: 320,
  },
});
