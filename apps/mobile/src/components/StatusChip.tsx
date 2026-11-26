import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { fonts, radius, spacing, typeScale } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Local copy of the engine union (src/lib/engine/types.ts). Do not import from the web app.
export type Status = 'okay' | 'tight' | 'short';

const chips: Record<
  Status,
  { word: string; icon: keyof typeof Ionicons.glyphMap; label: string }
> = {
  okay: {
    word: 'Okay',
    icon: 'checkmark-circle',
    label: 'Status: okay. You are on track until salary.',
  },
  tight: {
    word: 'Tight',
    icon: 'contrast',
    label: 'Status: tight. Money is low until salary, spend carefully.',
  },
  short: {
    word: 'Short',
    icon: 'alert-circle',
    label: 'Status: short. Bills are more than your money until salary.',
  },
};

export function StatusChip({ status }: { status: Status }) {
  const { colors } = useTheme();
  const chip = chips[status];
  const fill = { okay: colors.okay, tight: colors.tight, short: colors.short }[status];
  const on = { okay: colors.onOkay, tight: colors.onTight, short: colors.onShort }[status];

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={chip.label}
      style={[styles.chip, { backgroundColor: fill }]}
    >
      <Ionicons
        name={chip.icon}
        size={16}
        color={on}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
      <Text style={[styles.word, { color: on }]}>{chip.word}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    minHeight: 28,
    paddingVertical: spacing.xs,
    paddingHorizontal: 12,
    borderRadius: radius.full,
  },
  word: {
    ...typeScale.label,
    fontFamily: fonts.semiBold,
  },
});
