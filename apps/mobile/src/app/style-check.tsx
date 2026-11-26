import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';

import { StatusChip, type Status } from '@/components/StatusChip';
import {
  moneyNumbers,
  radius,
  spacing,
  typeScale,
  type ColorTokens,
  type TypeName,
} from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const statuses: Status[] = ['okay', 'tight', 'short'];
const typeNames = Object.keys(typeScale) as TypeName[];

function tryIntl(run: () => string): string {
  try {
    return run();
  } catch (e) {
    return `Error: ${e instanceof Error ? e.message : String(e)}`;
  }
}

export default function StyleCheck() {
  const { scheme, colors } = useTheme();
  const text = { color: colors.text };
  const secondary = { color: colors.textSecondary };

  const numberResult = tryIntl(() => new Intl.NumberFormat('en-IN').format(125000));
  const dateResult = tryIntl(() =>
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date()),
  );

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
    >
      <Section title="Status chips" colors={colors}>
        <View style={styles.chipRow}>
          {statuses.map((s) => (
            <StatusChip key={s} status={s} />
          ))}
        </View>
      </Section>

      <Section title="Type scale" colors={colors}>
        {typeNames.map((name) => (
          <Text key={name} style={[typeScale[name], text]}>
            {name}
          </Text>
        ))}
      </Section>

      <Section title={`Colours (${scheme})`} colors={colors}>
        {(Object.keys(colors) as (keyof ColorTokens)[]).map((token) => (
          <View key={token} style={styles.swatchRow}>
            <View
              style={[
                styles.swatch,
                { backgroundColor: colors[token], borderColor: colors.borderStrong },
              ]}
            />
            <Text style={[typeScale.label, text, styles.swatchName]}>{token}</Text>
            <Text style={[typeScale.label, secondary]}>{colors[token]}</Text>
          </View>
        ))}
      </Section>

      <Section title="Tabular numbers test" colors={colors}>
        <Text style={[typeScale.label, secondary]}>Display (48, Inter Bold)</Text>
        <View style={styles.numberBlock}>
          <Text style={[typeScale.display, moneyNumbers, text]}>₹1,111</Text>
          <Text style={[typeScale.display, moneyNumbers, text]}>₹8,888</Text>
        </View>
        <Text style={[typeScale.label, secondary]}>Body (16, Inter Regular)</Text>
        <View style={styles.numberBlock}>
          <Text style={[typeScale.body, moneyNumbers, text]}>₹1,111</Text>
          <Text style={[typeScale.body, moneyNumbers, text]}>₹8,888</Text>
        </View>
        <Text style={[typeScale.body, secondary]}>
          PASS if the right edges line up. FAIL if ₹1,111 is visibly narrower.
        </Text>
      </Section>

      <Section title="Intl on this phone" colors={colors}>
        <Text style={[typeScale.label, secondary]}>
          NumberFormat en-IN, 125000 (expect 1,25,000)
        </Text>
        <Text style={[typeScale.body, moneyNumbers, text]}>{numberResult}</Text>
        <Text style={[typeScale.label, secondary]}>
          DateTimeFormat en-IN, Asia/Kolkata, today
        </Text>
        <Text style={[typeScale.body, text]}>{dateResult}</Text>
      </Section>
    </ScrollView>
  );
}

function Section({
  title,
  colors,
  children,
}: {
  title: string;
  colors: ColorTokens;
  children: ReactNode;
}) {
  return (
    <View style={[styles.section, { backgroundColor: colors.surface }]}>
      <Text style={[typeScale.overline, { color: colors.textSecondary }]}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    gap: spacing.md,
  },
  section: {
    padding: spacing.md,
    gap: spacing.sm,
    borderRadius: radius.md,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 32,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
  swatchName: {
    flex: 1,
  },
  numberBlock: {
    alignItems: 'flex-start',
  },
});
