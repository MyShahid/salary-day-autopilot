import { Button, Card, Chip, Skeleton } from 'heroui-native';
import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { floorToRupees, safeBuildPlan } from '@spendura/engine';

import { Sheet } from '@/components/Sheet';
import { StatusChip, type Status } from '@/components/StatusChip';
import { homeFromEngine } from '@/data/homeFromEngine';
import { engineCheckBalances, engineCheckInput, engineCheckToday } from '@/data/shahidData';
import { formatMoney, formatRupees, phraseText } from '@/lib/money';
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

// Spendura status to HeroUI chip colour (theme maps success, warning, danger to okay, tight, short).
const heroChips: { status: Status; word: string; color: 'success' | 'warning' | 'danger' }[] = [
  { status: 'okay', word: 'Okay', color: 'success' },
  { status: 'tight', word: 'Tight', color: 'warning' },
  { status: 'short', word: 'Short', color: 'danger' },
];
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
      <EngineCheck colors={colors} />

      <HeroUISection colors={colors} />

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

// Engine check (task 027): Shahid's data on 28 Nov with three balances, run through @spendura/engine.
// Known answers are in report 018 (and report 027 for what changed since). Under each balance, the
// kept line and Set aside rows Home would show (task 028: bills show their full amount when short).
function EngineCheck({ colors }: { colors: ColorTokens }) {
  const text = { color: colors.text };
  const secondary = { color: colors.textSecondary };
  return (
    <Section title={`Engine check (${engineCheckToday})`} colors={colors}>
      {engineCheckBalances.map((balance) => {
        const result = safeBuildPlan(engineCheckInput(balance), engineCheckToday);
        return (
          <View key={balance} style={styles.engineRow}>
            <Text style={[typeScale.heading, moneyNumbers, text]}>Balance {formatMoney(balance)}</Text>
            {result.ok ? (
              <>
                <Text style={[typeScale.body, moneyNumbers, secondary]}>
                  {`${result.plan.status} · safe to spend ${formatRupees(floorToRupees(result.plan.safeToSpendToday))} · ${result.plan.cycle.daysLeft} days left · shortfall ${formatMoney(result.plan.shortfall)}`}
                </Text>
                <SetAsideCheck home={homeFromEngine(result.plan)} secondary={secondary} />
              </>
            ) : (
              <Text style={[typeScale.body, secondary]}>Error: {result.error}</Text>
            )}
          </View>
        );
      })}
    </Section>
  );
}

function SetAsideCheck({
  home,
  secondary,
}: {
  home: ReturnType<typeof homeFromEngine>;
  secondary: { color: string };
}) {
  return (
    <Text style={[typeScale.body, moneyNumbers, secondary]}>
      {`${phraseText(home.keptLine)}: ${home.setAsides.map((s) => `${s.title} ${formatMoney(s.amount)}`).join(' · ')}`}
    </Text>
  );
}

// HeroUI Native kit check (task 015). Colours come from src/global.css, not from here.
function HeroUISection({ colors }: { colors: ColorTokens }) {
  const [loading, setLoading] = useState(true);
  const [round, setRound] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Show the skeleton for 1.5 s, then the content. "Load again" repeats it.
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, [round]);

  return (
    <Section title="HeroUI" colors={colors}>
      <Text className="text-muted" style={typeScale.label}>
        Button (primary, secondary)
      </Text>
      <View style={styles.chipRow}>
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
      </View>

      <Text className="text-muted" style={typeScale.label}>
        Chip (okay, tight, short)
      </Text>
      <View style={styles.chipRow}>
        {heroChips.map((c) => (
          <Chip
            key={c.status}
            variant="primary"
            color={c.color}
            accessibilityLabel={`Status: ${c.word.toLowerCase()}`}
          >
            {c.word}
          </Chip>
        ))}
      </View>

      <Text className="text-muted" style={typeScale.label}>
        Card with money (Inter Bold, tabular numbers)
      </Text>
      <Card>
        <Card.Body>
          <Card.Description>Safe to spend</Card.Description>
          <Text className="text-foreground" style={[typeScale.display, moneyNumbers]}>
            ₹2,649
          </Text>
          <Text className="text-foreground" style={[typeScale.body, moneyNumbers]}>
            ₹1,111 and ₹8,888
          </Text>
        </Card.Body>
      </Card>

      <Text className="text-muted" style={typeScale.label}>
        Skeleton (loading placeholder)
      </Text>
      <Skeleton isLoading={loading} className="h-20 w-full rounded-xl">
        <Card>
          <Card.Body>
            <Card.Title>Loaded</Card.Title>
            <Card.Description>The skeleton shimmered, then this card faded in.</Card.Description>
          </Card.Body>
        </Card>
      </Skeleton>
      <Button variant="secondary" onPress={() => setRound((r) => r + 1)}>
        Load again
      </Button>

      <Text className="text-muted" style={typeScale.label}>
        Bottom sheet (@gorhom/bottom-sheet, task 017)
      </Text>
      <Button variant="primary" onPress={() => setSheetOpen(true)}>
        Open sheet
      </Button>
      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Sample sheet"
        action={{ label: 'Done', onPress: () => setSheetOpen(false) }}
      >
        <Text style={[typeScale.body, { color: colors.text }]}>
          This is how Quick add and Salary late will open.
        </Text>
      </Sheet>
    </Section>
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
  engineRow: {
    gap: spacing.xs,
  },
  numberBlock: {
    alignItems: 'flex-start',
  },
});
