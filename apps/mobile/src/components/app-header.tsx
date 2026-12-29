import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AivoColors, AivoTypography } from '@/constants/aivo-theme';

export type AppHeaderProps = {
  title: string;
  dateLabel?: string;
  avatarUri?: string;
  hasUnread?: boolean;
  onNotificationsPress?: () => void;
};

export function AppHeader({
  title,
  dateLabel,
  avatarUri,
  hasUnread = true,
  onNotificationsPress,
}: AppHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[styles.header, { paddingTop: insets.top + 12 }]}
      accessibilityRole="header">
      <View style={styles.identity}>
        <View style={styles.avatarWrap}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
          ) : (
            <View style={styles.avatar} />
          )}
          <View style={styles.onlineDot} />
        </View>
        <View style={styles.titles}>
          {dateLabel ? <Text style={styles.date}>{dateLabel}</Text> : null}
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Notifications"
        style={({ pressed }) => [styles.notifications, pressed && styles.pressed]}
        onPress={onNotificationsPress}>
        <Text style={styles.notificationsIcon}>{'\uE7F4'}</Text>
        {hasUnread ? <View style={styles.unreadDot} /> : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: AivoColors.surfaceContainerLow,
    paddingHorizontal: 16,
    paddingBottom: 12,
    zIndex: 40,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexShrink: 1,
  },
  avatarWrap: {
    width: 40,
    height: 40,
    flexShrink: 0,
    position: 'relative',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: AivoColors.surfaceContainerHighest,
    overflow: 'hidden',
  },
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: AivoColors.primaryContainer,
    borderWidth: 2,
    borderColor: AivoColors.surfaceContainerLow,
  },
  titles: {
    flexShrink: 1,
  },
  date: {
    ...AivoTypography.labelSm,
    color: AivoColors.onSurfaceVariant,
    textTransform: 'uppercase',
  },
  title: {
    ...AivoTypography.headlineSm,
    color: AivoColors.onSurface,
  },
  notifications: {
    position: 'relative',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationsIcon: {
    fontFamily: 'MaterialSymbolsOutlined',
    fontSize: 24,
    color: AivoColors.onSurfaceVariant,
    lineHeight: 28,
  },
  unreadDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: AivoColors.primaryContainer,
  },
  pressed: {
    backgroundColor: AivoColors.surfaceContainerHigh,
    opacity: 0.9,
  },
});

export default AppHeader;
