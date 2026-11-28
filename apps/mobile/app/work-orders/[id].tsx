import { BodyText, Card, Eyebrow, Heading } from '@vesper-s/ui-mobile';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/screen';

const sections = [
  { title: 'Job details', body: 'Customer, site, equipment and the work requested.' },
  { title: 'Inspections', body: 'Checklists captured on site.' },
  { title: 'Time', body: 'Travel and labour time for this job.' },
  { title: 'Parts & materials', body: 'Parts used, drawn from inventory.' },
  { title: 'Photos & evidence', body: 'Before/after photos and signatures, captured offline.' },
  { title: 'Completion', body: 'Complete the job and submit evidence for approval.' },
];

/** Work-order detail — shared record with VESPER S Web, opened from the Jobs tab. */
export default function WorkOrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <Screen>
      <Stack.Screen options={{ title: id ?? 'Work order' }} />
      <Eyebrow>Work order</Eyebrow>
      <Heading>{id}</Heading>
      <BodyText muted>
        This route is in place; work-order data loads from the VESPER S API once the work-orders
        module is implemented.
      </BodyText>
      {sections.map((section) => (
        <Card key={section.title}>
          <Heading level="section">{section.title}</Heading>
          <BodyText muted>{section.body}</BodyText>
        </Card>
      ))}
    </Screen>
  );
}
