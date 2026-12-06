import { EmptyState } from '@wovenui/react/components/empty-state';
import { Icon } from '@wovenui/react/components/icon';

export default function IconBlockExample() {
  return (
    <EmptyState
      title="Nothing to review"
      description="Documents you upload will appear here."
      icon={<Icon icon="tray" />}
    />
  );
}
