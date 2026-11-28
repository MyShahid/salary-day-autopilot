import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AddButton, addButtonClearance } from '@/components/AddButton';
import { Button } from '@/components/Button';
import { ListGroup, ListRow } from '@/components/ListRow';
import { StatusChip, type Status } from '@/components/StatusChip';
import { fakeHome } from '@/data/fakeHome';
import { formatRupees, phraseLabel, phraseText, rupeesLabel, type Phrase } from '@/lib/money';
import { moneyNumbers, radius, spacing, touchTarget, typeScale } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Buttons are not wired yet (task 011). They only show the pressed state.
const notWired = () => {};

const previewStates: { status: Status; title: string }[] = [
  { status: 'okay', title: 'Okay' },
  { status: 'tight', title: 'Tight' },
  { status: 'short', title: 'Short' },
];

export default function Home() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<Status>('okay');
  const data = fakeHome[status];

  const text = { color: colors.text };
  const secondary = { color: colors.textSecondary };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + spacing.md,
            paddingLeft: Math.max(spacing.md, insets.left),
            paddingRight: Math.max(spacing.md, insets.right),
            // The tab bar sits below this screen and takes the bottom inset.
            paddingBottom: addButtonClearance,
          },
        ]}
      >
        <View style={styles.section}>
          <View style={styles.daysRow}>
            <Text style={[typeScale.heading, text, styles.flex]}>{data.daysLine}</Text>
            <Link href="/settings" asChild>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Settings"
                android_ripple={{ color: colors.surfacePressed, borderless: true }}
                style={({ pressed }) => [
                  styles.iconButton,
                  pressed ? { backgroundColor: colors.surfacePressed } : null,
                ]}
              >
                <Ionicons
                  name="settings-outline"
                  size={24}
                  color={colors.text}
                  accessibilityElementsHidden
                  importantForAccessibility="no"
                />
              </Pressable>
            </Link>
          </View>
          <View style={styles.buttonRow}>
            <Button title="Salary late?" onPress={notWired} />
            <Button title="Unpaid leave?" onPress={notWired} />
          </View>
        </View>

        {data.shortBanner ? (
          <View
            accessible
            accessibilityRole="text"
            accessibilityLabel={phraseLabel(data.shortBanner)}
            style={[styles.banner, { backgroundColor: colors.short }]}
          >
            <Text style={[typeScale.body, moneyNumbers, { color: colors.onShort }]}>
              {phraseText(data.shortBanner)}
            </Text>
          </View>
        ) : null}

        <View style={[styles.section, styles.safeSection]}>
          <Text style={[typeScale.overline, secondary]}>Safe to spend today</Text>
          <View style={styles.numberRow}>
            <Text
              accessibilityLabel={`Safe to spend today, ${rupeesLabel(data.safeToSpend)}`}
              style={[typeScale.display, moneyNumbers, text]}
            >
              {formatRupees(data.safeToSpend)}
            </Text>
            <StatusChip status={data.status} />
          </View>
          <MoneyLine phrase={data.sentence} color={colors.text} />
          {data.note ? <Text style={[typeScale.body, secondary]}>{data.note}</Text> : null}
        </View>

        <View style={styles.section}>
          <Text style={[typeScale.overline, secondary]}>Set aside, left after bills</Text>
          <ListGroup>
            {data.setAsides.map((row) => (
              <ListRow
                key={row.title}
                title={row.title}
                subtitle={row.due ? `due ${row.due.short}` : undefined}
                amount={row.amount}
                accessibilityLabel={[
                  row.title,
                  rupeesLabel(row.amount),
                  row.due ? `due ${row.due.spoken}` : null,
                ]
                  .filter(Boolean)
                  .join(', ')}
              />
            ))}
          </ListGroup>
          <Text style={[typeScale.body, secondary]}>Paid: {data.paid.join(', ')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={[typeScale.overline, secondary]}>What I did and why</Text>
          {data.decisions.map((d) => (
            <Bullet key={phraseText(d)} color={colors.text}>
              <MoneyLine phrase={d} color={colors.text} />
            </Bullet>
          ))}
          <Button title="See all" onPress={notWired} />
        </View>

        <View style={[styles.section, styles.salaryRow]}>
          <Text style={[typeScale.body, text, styles.flex]}>{data.salaryLine}</Text>
          <Button title="See plan" onPress={notWired} />
        </View>

        {/* Preview only. Removed in the high-fi step. */}
        <View style={[styles.section, styles.preview, { borderColor: colors.border }]}>
          <Text style={[typeScale.overline, secondary]}>Preview only</Text>
          <View style={styles.buttonRow}>
            {previewStates.map((p) => (
              <Button
                key={p.status}
                title={p.title}
                accessibilityLabel={`Show ${p.title.toLowerCase()} state`}
                onPress={() => setStatus(p.status)}
              />
            ))}
          </View>
          <Link href="/style-check" asChild>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Open Style check"
              android_ripple={{ color: colors.surfacePressed }}
              style={({ pressed }) => [
                styles.link,
                pressed ? { backgroundColor: colors.surfacePressed } : null,
              ]}
            >
              <Text style={[typeScale.label, { color: colors.brand }]}>Open Style check</Text>
            </Pressable>
          </Link>
        </View>
      </ScrollView>

      <AddButton onPress={notWired} />
    </View>
  );
}

function MoneyLine({ phrase, color }: { phrase: Phrase; color: string }) {
  return (
    <Text
      accessibilityLabel={phraseLabel(phrase)}
      style={[typeScale.body, moneyNumbers, { color }]}
    >
      {phraseText(phrase)}
    </Text>
  );
}

function Bullet({ color, children }: { color: string; children: ReactNode }) {
  return (
    <View style={styles.bulletRow}>
      <Text
        style={[typeScale.body, { color }]}
        accessibilityElementsHidden
        importantForAccessibility="no"
      >
        {'•'}
      </Text>
      <View style={styles.flex}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    gap: spacing.lg,
  },
  section: {
    gap: spacing.sm,
  },
  // lg gap + sm = xl 32 above the big number.
  safeSection: {
    marginTop: spacing.sm,
  },
  daysRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconButton: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  banner: {
    padding: spacing.md,
    borderRadius: radius.md,
  },
  numberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  bulletRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  salaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
  preview: {
    borderTopWidth: 1,
    paddingTop: spacing.lg,
  },
  link: {
    minHeight: touchTarget,
    justifyContent: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
  },
});
