import { EmptyState, Heading } from '@vesper-s/ui-mobile';
import { Screen } from '@/components/screen';

export default function ScheduleScreen() {
  return (
    <Screen>
      <Heading>Schedule</Heading>
      <EmptyState
        title="Nothing scheduled"
        description="Dispatched visits and site schedules from Dispatch & Scheduling will appear here."
      />
    </Screen>
  );
}
