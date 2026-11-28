import { BodyText, Button, Card, Eyebrow, Heading } from '@vesper-s/ui-mobile';
import { Screen } from '@/components/screen';

/**
 * Technician sign-in. Email/password, Google and Apple sign-in are prepared in the
 * architecture but not implemented; buttons stay disabled until the auth module exists.
 */
export default function SignInScreen() {
  return (
    <Screen>
      <Eyebrow>VESPER S</Eyebrow>
      <Heading>Sign in</Heading>
      <BodyText muted>Use the account your organisation invited you with.</BodyText>
      <Card style={{ gap: 12 }}>
        <Button label="Continue with email" disabled />
        <Button label="Continue with Google" variant="secondary" disabled />
        <Button label="Continue with Apple" variant="secondary" disabled />
        <BodyText muted>Authentication is not connected yet.</BodyText>
      </Card>
    </Screen>
  );
}
