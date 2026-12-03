import { Fragment, type ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { formatMoney } from '@/lib/money';
import { moneyNumbers, radius, spacing, typeScale } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Display-only row (no chevron, no Pressable). Rows that open an edit screen come later.
// amount is paise (task 027).
export function ListRow({
  title,
  subtitle,
  amount,
  accessibilityLabel,
}: {
  title: string;
  subtitle?: string;
  amount: number;
  accessibilityLabel: string;
}) {
  const { colors } = useTheme();

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={accessibilityLabel}
      style={[styles.row, { backgroundColor: colors.surface }]}
    >
      <View style={styles.left}>
        <Text style={[typeScale.body, { color: colors.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[typeScale.label, { color: colors.textSecondary }]}>{subtitle}</Text>
        ) : null}
      </View>
      <Text style={[typeScale.heading, moneyNumbers, { color: colors.text }]}>
        {formatMoney(amount)}
      </Text>
    </View>
  );
}

// Rows in a rounded group with 1 px dividers inset 16 from the left.
export function ListGroup({ children }: { children: ReactElement[] }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.group, { backgroundColor: colors.surface }]}>
      {children.map((child, i) => (
        <Fragment key={child.key ?? i}>
          {i > 0 ? <View style={[styles.divider, { backgroundColor: colors.border }]} /> : null}
          {child}
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
  },
  left: {
    flex: 1,
  },
  group: {
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    marginLeft: spacing.md,
  },
});
