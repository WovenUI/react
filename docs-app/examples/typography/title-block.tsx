import { Icon } from '@wovenui/react/components/icon';
import { Title } from '@wovenui/react/components/title';

export default function TitleBlockExample() {
  return (
    <Title size="sm" tag="h5">
      <Icon icon="buildings" /> Block content
    </Title>
  );
}
