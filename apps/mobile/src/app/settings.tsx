import { StyleSheet, Text, View } from 'react-native';

import { spacing, typeScale } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Placeholder (task 013). Pushed from the gear on Home, with a back arrow.
export default function Settings() {
  const { colors } = useTheme();

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Text accessibilityRole="header" style={[typeScale.title, { color: colors.text }]}>
        Settings
      </Text>
      <Text style={[typeScale.body, { color: colors.textSecondary }]}>Comes in a later step.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
});
