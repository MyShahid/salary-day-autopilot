import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts, radius, spacing, typeScale } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Floating "+ Add" pill, Home only. Sits 16 above the tab bar and 16 from the right edge.
// The tab bar takes the bottom safe area inset, so no bottom inset is added here.
export function AddButton({ onPress }: { onPress: () => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Add an entry"
      android_ripple={{ color: colors.brandPressed, borderless: false }}
      style={({ pressed }) => [
        styles.pill,
        {
          right: insets.right + spacing.md,
          bottom: spacing.md,
          backgroundColor: pressed ? colors.brandPressed : colors.brand,
          shadowColor: colors.scrim,
        },
      ]}
    >
      <Ionicons
        name="add"
        size={24}
        color={colors.onBrand}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
      <Text style={[styles.text, { color: colors.onBrand }]}>Add</Text>
    </Pressable>
  );
}

// Height 56 + 16 gap + 16 bottom = 88, the Home bottom padding.
export const addButtonClearance = 88;

const styles = StyleSheet.create({
  pill: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 56,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    elevation: 6,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  text: {
    ...typeScale.body,
    fontFamily: fonts.semiBold,
  },
});
