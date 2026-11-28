import { EmptyState, Heading } from '@vesper-s/ui-mobile';
import { Link } from 'expo-router';
import { Screen } from '@/components/screen';

export default function JobsScreen() {
  return (
    <Screen>
      <Heading>Jobs</Heading>
      <EmptyState
        title="No jobs assigned"
        description="Work orders assigned to you in VESPER S Web will sync here, including while offline."
      >
        {__DEV__ ? (
          <Link href="/work-orders/WO-EXAMPLE" style={{ marginTop: 8 }}>
            Development: open the work-order detail route
          </Link>
        ) : null}
      </EmptyState>
    </Screen>
  );
}
