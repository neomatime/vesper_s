import { colors, semantic } from '@vesper-s/design-tokens';
import { Tabs } from 'expo-router/js-tabs';
import { TabIcon } from '@/components/tab-icon';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: semantic.surface },
        headerTitleStyle: { fontWeight: '400', color: semantic.text },
        tabBarActiveTintColor: colors.brand[700],
        tabBarInactiveTintColor: colors.charcoal[400],
        tabBarStyle: { backgroundColor: semantic.surface, borderTopColor: semantic.border },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => (
            <TabIcon color={color} name={{ ios: 'house', android: 'home', web: 'home' }} />
          ),
        }}
      />
      <Tabs.Screen
        name="jobs"
        options={{
          title: 'Jobs',
          tabBarIcon: ({ color }) => (
            <TabIcon
              color={color}
              name={{ ios: 'wrench.and.screwdriver', android: 'build', web: 'build' }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="schedule"
        options={{
          title: 'Schedule',
          tabBarIcon: ({ color }) => (
            <TabIcon
              color={color}
              name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          tabBarIcon: ({ color }) => (
            <TabIcon
              color={color}
              name={{ ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' }}
            />
          ),
        }}
      />
    </Tabs>
  );
}
