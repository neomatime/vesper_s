import { semantic } from '@vesper-s/design-tokens';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: semantic.accent,
    background: semantic.background,
    card: semantic.surface,
    text: semantic.text,
    border: semantic.border,
  },
};

/**
 * Root navigator. `(tabs)` is the technician's home; `(auth)` holds sign-in; work-order
 * detail screens push on top of the tabs. Session gating (redirecting signed-out users to
 * `(auth)`) is added when authentication is implemented.
 */
export default function RootLayout() {
  return (
    <ThemeProvider value={theme}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: semantic.text,
          headerStyle: { backgroundColor: semantic.surface },
          contentStyle: { backgroundColor: semantic.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="work-orders/[id]" options={{ title: 'Work order' }} />
      </Stack>
    </ThemeProvider>
  );
}
