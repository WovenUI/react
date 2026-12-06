import { PageHeader } from '@wovenui/react/components/page-header';
import { Tag } from '@wovenui/react/components/tag';

export default function MetaExample() {
  return (
    <PageHeader
      title="Riverside Tower"
      subtitle="42 units, South Congress"
      meta={
        <>
          <Tag variant="success" text="Active" />
          <span>Occupancy 91%</span>
        </>
      }
    />
  );
}
