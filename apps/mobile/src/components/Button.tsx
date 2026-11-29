import { Pressable, StyleSheet, Text } from 'react-native';

import { fonts, radius, spacing, touchTarget, typeScale } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Secondary button only (task 011). Primary comes later.
export function Button({
  title,
  onPress,
  accessibilityLabel,
}: {
  title: string;
  onPress: () => void;
  accessibilityLabel?: string;
}) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      android_ripple={{ color: colors.brandSoftPressed }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: pressed ? colors.brandSoftPressed : colors.brandSoft },
      ]}
    >
      <Text style={[styles.text, { color: colors.brand }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: touchTarget,
    paddingVertical: 12,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    overflow: 'hidden',
  },
  text: {
    ...typeScale.body,
    fontFamily: fonts.semiBold,
  },
});
