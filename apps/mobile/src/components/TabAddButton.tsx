import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Round "+" in the centre of the tab bar, raised above it (Shahid, 28 Nov). Replaces the floating Add pill.
// It never opens a tab: it runs onPress only. Not wired yet, like the other Home buttons.
const size = 56;
// How far the circle sticks out above the top of the tab bar.
const lift = 20;

export function TabAddButton({
  style,
  onPress,
}: {
  style?: StyleProp<ViewStyle>;
  onPress: () => void;
}) {
  const { colors } = useTheme();

  return (
    <View style={[style, styles.slot]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="Add an entry"
        android_ripple={{ color: colors.brandPressed, borderless: true, radius: size / 2 }}
        style={({ pressed }) => [
          styles.circle,
          {
            backgroundColor: pressed ? colors.brandPressed : colors.brand,
            borderColor: colors.surface,
            shadowColor: colors.scrim,
          },
        ]}
      >
        <Ionicons
          name="add"
          size={32}
          color={colors.onBrand}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    flex: 1,
    alignItems: 'center',
    overflow: 'visible',
  },
  circle: {
    width: size,
    height: size,
    marginTop: -lift,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    // A ring in the tab bar colour so the circle reads as cut out of the bar.
    borderWidth: 4,
    elevation: 6,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});
