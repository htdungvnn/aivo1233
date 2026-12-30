import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AivoColors } from '@/constants/aivo-theme';

SplashScreen.preventAutoHideAsync();

const fontSources = {
  'Inter-Regular': require('../../assets/fonts/Inter-Regular.ttf'),
  'Inter-SemiBold': require('../../assets/fonts/Inter-SemiBold.ttf'),
  'Inter-Bold': require('../../assets/fonts/Inter-Bold.ttf'),
  'Manrope-Bold': require('../../assets/fonts/Manrope-Bold.ttf'),
  'Manrope-ExtraBold': require('../../assets/fonts/Manrope-ExtraBold.ttf'),
  MaterialSymbolsOutlined: require('@expo-google-fonts/material-symbols/400Regular/MaterialSymbols_400Regular.ttf'),
  MaterialSymbolsFilled: require('@expo-google-fonts/material-symbols/400Regular_Filled/MaterialSymbols_400Regular_Filled.ttf'),
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontSources);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <React.Fragment>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: styles.content,
        }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="index" />
        <Stack.Screen name="nutrition" />
      </Stack>
      <AnimatedSplashOverlay />
    </React.Fragment>
  );
}

const styles = StyleSheet.create({
  content: {
    backgroundColor: AivoColors.surface,
  },
});
