import { semantic } from '@vesper-s/design-tokens';
import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: semantic.background },
        headerTintColor: semantic.text,
        contentStyle: { backgroundColor: semantic.background },
      }}
    >
      <Stack.Screen name="sign-in" options={{ title: '' }} />
    </Stack>
  );
}
