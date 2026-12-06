import { DescList } from '@wovenui/react/components/desc-list';
import { Tag } from '@wovenui/react/components/tag';

export default function DescBlockExample() {
  return (
    <DescList horizontal className="divided">
      <div>
        <dt>Status</dt>
        <dd>
          <Tag variant="success" text="Active" />
        </dd>
      </div>
    </DescList>
  );
}
