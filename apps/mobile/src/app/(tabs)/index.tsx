import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { Button, Card, Chip } from 'heroui-native';
import { Fragment, useMemo, type ReactElement } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CountUpRupees } from '@/components/CountUpRupees';
import { type Status } from '@/components/StatusChip';
import { safeBuildPlan, toIndiaDate } from '@spendura/engine';

import { type IconName } from '@/data/fakeHome';
import { homeFromEngine } from '@/data/homeFromEngine';
import { homeInput } from '@/data/shahidData';
import { formatMoney, moneyLabel, phraseLabel, phraseText, rupeesLabel, type Phrase } from '@/lib/money';
import {
  moneyNumbers,
  radius,
  spacing,
  touchTarget,
  typeScale,
  type ColorTokens,
} from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Buttons are not wired yet (task 011). They only show the pressed state.
const notWired = () => {};

// Same icon, word and screen reader label as components/StatusChip.tsx. Colour is never alone.
// Spendura status to HeroUI chip colour (theme maps success, warning, danger to okay, tight, short).
const heroChips: Record<
  Status,
  {
    word: string;
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    color: 'success' | 'warning' | 'danger';
  }
> = {
  okay: {
    word: 'Okay',
    icon: 'checkmark-circle',
    label: 'Status: okay. You are on track until salary.',
    color: 'success',
  },
  tight: {
    word: 'Tight',
    icon: 'contrast',
    label: 'Status: tight. Money is low until salary, spend carefully.',
    color: 'warning',
  },
  short: {
    word: 'Short',
    icon: 'alert-circle',
    label: 'Status: short. Bills are more than your money until salary.',
    color: 'danger',
  },
};

export default function Home() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  // Every number, date and status on Home comes from the engine (task 027). Today is the India date.
  const result = useMemo(() => safeBuildPlan(homeInput, toIndiaDate(new Date())), []);

  const text = { color: colors.text };
  const secondary = { color: colors.textSecondary };

  if (!result.ok) {
    return (
      <View
        style={[
          styles.screen,
          styles.errorScreen,
          { backgroundColor: colors.background, paddingTop: insets.top + spacing.lg },
        ]}
      >
        <Text style={[typeScale.heading, text]}>Could not work out your plan</Text>
        <Text style={[typeScale.body, secondary]}>{result.error}</Text>
      </View>
    );
  }
  const data = homeFromEngine(result.plan);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            // 12 below the status bar (Shahid, 28 Nov: 32 and 24 were too low).
            paddingTop: insets.top + spacing.sm + spacing.xs,
            paddingLeft: Math.max(spacing.md, insets.left),
            paddingRight: Math.max(spacing.md, insets.right),
            // The tab bar sits below this screen and takes the bottom inset.
            // xl plus 20 for the raised "+" that sticks up into the screen.
            paddingBottom: spacing.xl + 20,
          },
        ]}
      >
        <View style={styles.section}>
          <View style={styles.daysRow}>
            <View
              accessible
              accessibilityRole="text"
              accessibilityLabel={`In your account, ${moneyLabel(data.balance)}`}
              style={[styles.flex, styles.balanceRow]}
            >
              <IconCircle icon="wallet-outline" colors={colors} size={44} />
              <View>
                <Text style={[typeScale.overline, secondary]}>In your account</Text>
                <Text style={[typeScale.title, moneyNumbers, text]}>
                  {formatMoney(data.balance)}
                </Text>
              </View>
            </View>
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
            <Button variant="secondary" onPress={notWired}>
              Salary late?
            </Button>
            <Button variant="secondary" onPress={notWired}>
              Unpaid leave?
            </Button>
          </View>
        </View>

        {/* Short banner and safe to spend card stay together, 16 apart (Shahid, 28 Nov). */}
        <View style={styles.bannerAndCard}>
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

          <Card>
            <Card.Body>
              <View style={styles.safeBlock}>
                <Text style={[typeScale.overline, secondary, styles.centre]}>Safe to spend today</Text>
                {/* The screen reader reads only the final amount, never the moving one. */}
                <View
                  accessible
                  accessibilityRole="text"
                  accessibilityLabel={`Safe to spend today, ${rupeesLabel(data.safeToSpend)}`}
                >
                  <CountUpRupees amount={data.safeToSpend} />
                </View>
                <HomeStatusChip status={data.status} colors={colors} />
                <Text style={[typeScale.label, secondary, styles.centre]}>{data.daysLine}</Text>
              </View>
            </Card.Body>
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={[typeScale.overline, secondary]}>Paid this cycle</Text>
          <IconGroup colors={colors}>
            {data.paid.map((row) => (
              <IconRow
                key={row.title}
                icon={row.icon}
                title={row.title}
                amount={row.amount}
                accessibilityLabel={`Paid ${row.title}, ${moneyLabel(row.amount)}`}
                colors={colors}
              />
            ))}
          </IconGroup>
        </View>

        <View style={styles.section}>
          <Text style={[typeScale.overline, secondary]}>Set aside</Text>
          <MoneyLine phrase={data.keptLine} color={colors.text} />
          <IconGroup colors={colors}>
            {data.setAsides.map((row) => (
              <IconRow
                key={row.title}
                icon={row.icon}
                title={row.title}
                subtitle={row.due ? `due ${row.due.short}` : undefined}
                amount={row.amount}
                colors={colors}
                accessibilityLabel={[
                  row.title,
                  moneyLabel(row.amount),
                  row.due ? `due ${row.due.spoken}` : null,
                ]
                  .filter(Boolean)
                  .join(', ')}
              />
            ))}
          </IconGroup>
          <View
            accessible
            accessibilityRole="text"
            accessibilityLabel={phraseLabel(data.freeLine)}
            style={[styles.freeRow, { backgroundColor: colors.brandSoft }]}
          >
            <Text style={[typeScale.heading, moneyNumbers, text]}>{phraseText(data.freeLine)}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[typeScale.overline, secondary]}>What I did for you</Text>
          <IconGroup colors={colors}>
            {[
              ...data.decisions.map((d, i) => (
                <IconRow
                  key={`decision-${i}`}
                  icon={d.icon}
                  title={d.title}
                  subtitle={d.reason}
                  amount={d.amount}
                  accessibilityLabel={[
                    d.title,
                    d.amount !== undefined ? moneyLabel(d.amount) : null,
                    d.reason,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                  colors={colors}
                />
              )),
              <Pressable
                key="see-all"
              accessibilityRole="button"
              accessibilityLabel="See all decisions"
              onPress={notWired}
              android_ripple={{ color: colors.surfacePressed }}
              style={({ pressed }) => [
                styles.seeAllRow,
                pressed ? { backgroundColor: colors.surfacePressed } : null,
              ]}
            >
              <Text style={[typeScale.label, styles.flex, { color: colors.brand }]}>See all</Text>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.brand}
                accessibilityElementsHidden
                importantForAccessibility="no"
              />
            </Pressable>,
            ]}
          </IconGroup>
        </View>

        <View style={styles.section}>
          <Text style={[typeScale.body, text]}>{data.salaryLine}</Text>
          <View style={styles.buttonRow}>
            <Button variant="secondary" onPress={notWired}>
              Change bill order
            </Button>
            <Button variant="secondary" onPress={notWired}>
              {"See next month's plan"}
            </Button>
          </View>
        </View>

        {/* Preview only. Removed in the high-fi step. */}
        <View style={[styles.section, styles.preview, { borderColor: colors.border }]}>
          <Text style={[typeScale.overline, secondary]}>Preview only</Text>
          <View style={styles.buttonRow}>
            <Link href="/style-check" asChild>
              <Button
                variant="secondary"
                accessibilityRole="link"
                accessibilityLabel="Open Style check"
              >
                Open Style check
              </Button>
            </Link>
          </View>
        </View>
      </ScrollView>

    </View>
  );
}

function HomeStatusChip({ status, colors }: { status: Status; colors: ColorTokens }) {
  const chip = heroChips[status];
  // Icon colour matches the chip text, like StatusChip.tsx.
  const on = { okay: colors.onOkay, tight: colors.onTight, short: colors.onShort }[status];
  return (
    <Chip
      variant="primary"
      color={chip.color}
      // HeroUI's chip.css sets align-self: flex-start, which kept the chip on the left.
      className="self-center"
      accessible
      accessibilityRole="text"
      accessibilityLabel={chip.label}
    >
      <Ionicons
        name={chip.icon}
        size={16}
        color={on}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
      <Chip.Label>{chip.word}</Chip.Label>
    </Chip>
  );
}

function IconCircle({
  icon,
  colors,
  size = 36,
}: {
  icon: IconName;
  colors: ColorTokens;
  size?: number;
}) {
  return (
    <View
      style={[styles.iconCircle, { width: size, height: size, backgroundColor: colors.brandSoft }]}
    >
      <Ionicons
        name={icon}
        size={Math.round(size * 0.55)}
        color={colors.brand}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
    </View>
  );
}

// One row used by Paid, Set aside and What I did: icon, title, optional subtitle, amount on the right.
function IconRow({
  icon,
  title,
  subtitle,
  amount,
  accessibilityLabel,
  colors,
}: {
  icon: IconName;
  title: string;
  subtitle?: string;
  amount?: number;
  accessibilityLabel: string;
  colors: ColorTokens;
}) {
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={accessibilityLabel}
      style={styles.iconRow}
    >
      <IconCircle icon={icon} colors={colors} />
      <View style={styles.flex}>
        <Text style={[typeScale.body, { color: colors.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[typeScale.label, { color: colors.textSecondary }]}>{subtitle}</Text>
        ) : null}
      </View>
      {amount !== undefined ? (
        <Text style={[typeScale.heading, moneyNumbers, { color: colors.text }]}>
          {formatMoney(amount)}
        </Text>
      ) : null}
    </View>
  );
}

// Rounded box with 1 px dividers inset 16, same look as ListGroup (components/ListRow.tsx).
function IconGroup({ colors, children }: { colors: ColorTokens; children: ReactElement[] }) {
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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  errorScreen: {
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  // 40: between xl 32 (too tight) and 2xl 48 (too loose), Shahid 28 Nov.
  content: {
    gap: spacing.xl + spacing.sm,
  },
  section: {
    gap: spacing.sm,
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
  // Pulled up 8, so the space above is 32 while the space below stays 40 (Shahid, 28 Nov).
  bannerAndCard: {
    gap: spacing.md,
    marginTop: -spacing.sm,
  },
  banner: {
    padding: spacing.md,
    borderRadius: radius.md,
  },
  safeBlock: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  centre: {
    textAlign: 'center',
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  freeRow: {
    minHeight: 56,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
  },
  // Same look as ListGroup (components/ListRow.tsx): rounded box, 1 px dividers inset 16.
  group: {
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    marginLeft: spacing.md,
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
  },
  iconCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  seeAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: touchTarget,
    paddingHorizontal: spacing.md,
  },
  flex: {
    flex: 1,
  },
  preview: {
    borderTopWidth: 1,
    paddingTop: spacing.lg,
  },
});
