import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabAddButton } from '@/components/TabAddButton';
import { fonts } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

type IconName = ComponentProps<typeof Ionicons>['name'];

// 4 tabs from docs/design/style-basics.md "Tab bar" (task 013).
// Active: filled brand icon and brand label. Inactive: outline icon, text-secondary label.
const tabs: { name: string; title: string; icon: IconName; iconActive: IconName }[] = [
  { name: 'index', title: 'Home', icon: 'home-outline', iconActive: 'home' },
  { name: 'plan', title: 'Plan', icon: 'calendar-outline', iconActive: 'calendar' },
  { name: 'budget', title: 'Budget', icon: 'wallet-outline', iconActive: 'wallet' },
  { name: 'history', title: 'History', icon: 'time-outline', iconActive: 'time' },
];

// Bar height 64 plus the bottom safe area inset.
const tabBarHeight = 64;

export default function TabsLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { fontFamily: fonts.semiBold },
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          height: tabBarHeight + insets.bottom,
        },
        // Overline size 12, Medium 500, no caps.
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
        tabBarItemStyle: { minHeight: 48, minWidth: 48 },
      }}
    >
      {tabs.slice(0, 2).map(tabScreen)}
      {/* Raised "+" in the centre (task 016). It never opens the add route. */}
      <Tabs.Screen
        name="add"
        options={{
          title: 'Add',
          tabBarAccessibilityLabel: 'Add an entry',
          tabBarButton: (props) => <TabAddButton style={props.style} onPress={notWired} />,
        }}
      />
      {tabs.slice(2).map(tabScreen)}
    </Tabs>
  );

  function tabScreen(t: (typeof tabs)[number]) {
    return (
      <Tabs.Screen
        key={t.name}
        name={t.name}
        options={{
          title: t.title,
          // Home has no header. It pads by the safe area top inset instead.
          headerShown: t.name !== 'index',
          tabBarAccessibilityLabel: t.title,
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? t.iconActive : t.icon}
              size={24}
              color={focused ? colors.brand : colors.textSecondary}
            />
          ),
        }}
      />
    );
  }
}

// Not wired yet, like the other Home buttons. Quick add comes in a later task.
const notWired = () => {};
