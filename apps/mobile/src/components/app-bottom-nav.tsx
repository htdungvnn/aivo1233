import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AivoColors, AivoTypography } from '@/constants/aivo-theme';

export type TabItem = {
  key: string;
  label: string;
  /** Material Symbols ligature or PUA glyph (iconType omitted/'symbol') or an image URI (iconType 'image'). */
  icon: string;
  iconType?: 'symbol' | 'image';
  active?: boolean;
};

export type AppBottomNavProps = {
  items: TabItem[];
  onPress?: (key: string) => void;
};

export function AppBottomNav({ items, onPress }: AppBottomNavProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[styles.nav, { paddingBottom: Math.max(insets.bottom, 4) + 4 }]}
      accessibilityRole="navigation"
      accessibilityLabel="Primary">
      {items.map((item) => {
        const active = Boolean(item.active);
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [
              styles.tab,
              active && styles.tabActive,
              pressed && styles.pressed,
            ]}
            onPress={() => onPress?.(item.key)}>
            {item.iconType === 'image' ? (
              <Image source={typeof item.icon === 'number' ? item.icon : { uri: item.icon }} style={[styles.imageIcon, active && styles.imageIconActive]} />
            ) : (
              <Text style={[styles.symbolIcon, active && styles.symbolIconActive]}>
                {item.icon}
              </Text>
            )}
            <Text
              numberOfLines={1}
              style={[styles.label, active && styles.labelActive]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: AivoColors.surfaceContainerLow,
    paddingHorizontal: 8,
    paddingTop: 4,
  },
  tab: {
    flexShrink: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tabActive: {
    backgroundColor: AivoColors.primaryContainer,
  },
  pressed: {
    opacity: 0.85,
  },
  symbolIcon: {
    fontFamily: 'MaterialSymbolsOutlined',
    fontSize: 18,
    lineHeight: 22,
    color: AivoColors.onSurfaceVariant,
    marginVertical: 2,
  },
  symbolIconActive: {
    fontFamily: 'MaterialSymbolsFilled',
    color: AivoColors.onPrimaryContainer,
  },
  imageIcon: {
    width: 18,
    height: 18,
    marginVertical: 2,
    resizeMode: 'contain',
  },
  imageIconActive: {
    tintColor: '#000000',
  },
  label: {
    ...AivoTypography.labelSm,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 0.5,
    color: AivoColors.onSurfaceVariant,
    marginTop: 2,
  },
  labelActive: {
    color: AivoColors.onPrimaryContainer,
  },
});

export default AppBottomNav;
