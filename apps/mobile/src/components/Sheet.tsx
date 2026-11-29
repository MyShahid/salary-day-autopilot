import Ionicons from '@expo/vector-icons/Ionicons';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { Button } from 'heroui-native';
import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius, spacing, touchTarget, typeScale } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export type SheetAction = { label: string; onPress: () => void };

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children?: ReactNode;
  // Main action: full-width primary button at the bottom of the sheet.
  action?: SheetAction;
};

// Spendura bottom sheet (style-basics "Bottom sheet", task 017). Built on @gorhom/bottom-sheet.
// Controlled: the parent owns `open`. Every way of closing (swipe down, scrim tap, Close,
// Android back, the action calling onClose) ends in onClose via onDismiss.
// Reduce motion: gorhom's default overrideReduceMotion is ReduceMotion.System, so the slide
// is skipped when the phone setting is on.
export function Sheet({ open, onClose, title, children, action }: SheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const ref = useRef<BottomSheetModal>(null);
  // True while the sheet is on screen. dismiss() on a sheet that is not shown leaves gorhom
  // stuck in DISMISSING, and then present() draws nothing (017 phone check, 29 Nov).
  const shown = useRef(false);

  useEffect(() => {
    if (open) {
      shown.current = true;
      ref.current?.present();
    } else if (shown.current) {
      ref.current?.dismiss();
    }
  }, [open]);

  // gorhom does not close on the Android back button by itself.
  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      ref.current?.dismiss();
      return true;
    });
    return () => sub.remove();
  }, [open]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
        // The scrim token already carries its alpha, so the backdrop itself is fully opaque.
        opacity={1}
        style={[props.style, { backgroundColor: colors.scrim }]}
      />
    ),
    [colors.scrim],
  );

  return (
    <BottomSheetModal
      ref={ref}
      onDismiss={() => {
        shown.current = false;
        onClose();
      }}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      backgroundStyle={[styles.background, { backgroundColor: colors.surface }]}
      handleStyle={styles.handle}
      handleIndicatorStyle={[styles.handleIndicator, { backgroundColor: colors.borderStrong }]}
      keyboardBehavior="interactive"
      android_keyboardInputMode="adjustResize"
    >
      <BottomSheetView
        accessibilityViewIsModal
        style={[styles.content, { paddingBottom: spacing.lg + insets.bottom }]}
      >
        <View style={styles.header}>
          <Text style={[typeScale.title, styles.title, { color: colors.text }]}>{title}</Text>
          <Pressable
            onPress={() => ref.current?.dismiss()}
            accessibilityRole="button"
            accessibilityLabel="Close"
            style={styles.close}
          >
            <Ionicons name="close" size={24} color={colors.text} />
          </Pressable>
        </View>
        {children}
        {action ? (
          <Button variant="primary" onPress={action.onPress} className="w-full">
            {action.label}
          </Button>
        ) : null}
      </BottomSheetView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  background: {
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  handle: {
    paddingTop: spacing.sm,
    paddingBottom: 0,
  },
  handleIndicator: {
    width: 32,
    height: 4,
  },
  content: {
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
  },
  close: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -spacing.sm,
  },
});
