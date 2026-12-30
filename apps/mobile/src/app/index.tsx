import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppBottomNav, type TabItem } from '@/components/app-bottom-nav';
import { AppHeader } from '@/components/app-header';
import { AivoColors } from '@/constants/aivo-theme';

const AVATAR_ASSET = require('../../assets/images/avatar-home.jpg');

const TABS: readonly Omit<TabItem, 'active'>[] = [
  { key: 'home', label: 'Home', icon: '\uE88A' },
  { key: 'daily-plan', label: 'Daily Plan', icon: '\uE935' },
  { key: 'ai-coach', label: 'AI Coach', icon: require('../../assets/images/aivo-icon-logo.png'), iconType: 'image' },
  { key: 'meal-plan', label: 'Meal Plan', icon: '\uE556' },
  { key: 'settings', label: 'Settings', icon: '\uE8B8' },
];

function formatDateLabel(date: Date): string {
  const weekday = date
    .toLocaleDateString('en-US', { weekday: 'long' })
    .toUpperCase();
  const month = date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  return `${weekday}, ${month} ${date.getDate()}`;
}

export default function HomeScreen() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [notificationsPressed, setNotificationsPressed] = useState(false);
  const dateLabel = useMemo(() => formatDateLabel(new Date()), []);
  const activeTitle =
    TABS.find((tab) => tab.key === activeTab)?.label ?? 'Home';

  const items = useMemo<TabItem[]>(
    () => TABS.map((tab) => ({ ...tab, active: tab.key === activeTab })),
    [activeTab],
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={[]}>
      <AppHeader
        title={activeTitle}
        dateLabel={dateLabel}
        avatarUri={AVATAR_ASSET.uri as string}
        hasUnread={!notificationsPressed}
        onNotificationsPress={() => setNotificationsPressed(true)}
      />
      <View style={styles.content}>
        <View style={styles.canvas}>
          <Text style={styles.canvasLabel}>Common Layout — Content Area</Text>
          {notificationsPressed ? (
            <Text style={styles.status}>Notifications are up to date.</Text>
          ) : null}
        </View>
      </View>
      <AppBottomNav items={items} onPress={setActiveTab} />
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
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 84,
  },
  canvas: {
    flex: 1,
    minHeight: 260,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: AivoColors.outlineVariant,
    padding: 24,
  },
  canvasLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
    color: AivoColors.onSurfaceVariant,
    opacity: 0.7,
    textAlign: 'center',
  },
  status: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    lineHeight: 20,
    color: AivoColors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: 12,
  },
});
