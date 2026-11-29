import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import {
  cancelAnimation,
  Easing,
  useAnimatedReaction,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { formatRupees, rupeesLabel } from '@/lib/money';
import { moneyNumbers, typeScale } from '@/theme/tokens';

// Safe to spend count-up (PLAN section 9, 28 Nov). Display only, no money maths:
// the amount comes worked out, this only shows the frames in between.
// First mount counts from 0. A new amount counts from the old one. Reduce motion shows it at once.
const duration = 700;

export function CountUpRupees({ amount }: { amount: number }) {
  const reduceMotion = useReducedMotion();
  const value = useSharedValue(reduceMotion ? amount : 0);
  const [shown, setShown] = useState(reduceMotion ? amount : 0);

  useEffect(() => {
    if (reduceMotion) {
      cancelAnimation(value);
      value.value = amount;
      setShown(amount);
      return;
    }
    value.value = withTiming(amount, { duration, easing: Easing.out(Easing.cubic) });
  }, [amount, reduceMotion, value]);

  // Whole rupees on every frame. withTiming does not overshoot, so a frame never passes the final amount.
  useAnimatedReaction(
    () => Math.floor(value.value),
    (current, previous) => {
      if (current !== previous) {
        scheduleOnRN(setShown, current);
      }
    },
  );

  return (
    <Text
      accessibilityLabel={rupeesLabel(amount)}
      className="text-foreground"
      style={[typeScale.display, moneyNumbers]}
    >
      {formatRupees(shown)}
    </Text>
  );
}
