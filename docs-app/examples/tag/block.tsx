import { Tag } from '@wovenui/react/components/tag';
import { Icon } from '@wovenui/react/components/icon';

export default function BlockExample() {
  return (
    <Tag variant="brand">
      <Icon icon="car" aria-hidden="true" /> Parking
    </Tag>
  );
}
