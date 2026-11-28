import { BodyText, Card, Eyebrow, Heading } from '@vesper-s/ui-mobile';
import { Screen } from '@/components/screen';

export default function HomeScreen() {
  return (
    <Screen>
      <Eyebrow>VESPER S Mobile</Eyebrow>
      <Heading>Today</Heading>
      <Card>
        <Heading level="section">Your day at a glance</Heading>
        <BodyText muted>
          Assigned jobs, next site visit and outstanding job completions will appear here once your
          account is connected to your organisation.
        </BodyText>
      </Card>
    </Screen>
  );
}
