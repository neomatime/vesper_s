import { Badge, Card } from '@vesper-s/ui-web';
import { getNavGroupLabel, type NavItem } from '../navigation/navigation';
import { PageHeader } from './page-header';

/**
 * Scaffold page used by every module route until that module is implemented.
 * Approved screen designs replace the body of this page module by module.
 */
export function ModulePage({ item }: { item: NavItem }) {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        breadcrumb={`${getNavGroupLabel(item.slug)} / ${item.title}`}
        title={item.title}
        description={item.description}
      />
      <Card className="p-8">
        <div className="flex items-center gap-3">
          <Badge>Scaffold</Badge>
          <h2 className="text-lg text-text">Module not yet implemented</h2>
        </div>
        <p className="mt-3 max-w-2xl text-sm text-text-muted">
          The route, navigation and layout for this module are in place. Data, actions and the
          approved screen design are added when the module is built against the VESPER S API.
        </p>
      </Card>
    </div>
  );
}
