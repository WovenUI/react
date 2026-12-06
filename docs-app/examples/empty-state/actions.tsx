import { Button } from '@wovenui/react/components/button';
import { EmptyState } from '@wovenui/react/components/empty-state';

export default function ActionsExample() {
  return (
    <EmptyState
      icon="🏢"
      title="No properties yet"
      description="Add your first property to start tracking units, tenants, and leases."
      actions={<Button variant="brand" size="sm" text="Add Property" />}
    />
  );
}
