import { BodyText, Button, Card, Heading } from '@vesper-s/ui-mobile';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/screen';
import { apiBaseUrl } from '@/services/api';

export default function MoreScreen() {
  const router = useRouter();
  return (
    <Screen>
      <Heading>More</Heading>
      <Card>
        <Heading level="section">Account</Heading>
        <BodyText muted>Profile, notifications and sync status will be available here.</BodyText>
      </Card>
      <Card>
        <Heading level="section">Connection</Heading>
        <BodyText muted>API: {apiBaseUrl}</BodyText>
      </Card>
      <Button label="Sign in" variant="secondary" onPress={() => router.push('/sign-in')} />
    </Screen>
  );
}
