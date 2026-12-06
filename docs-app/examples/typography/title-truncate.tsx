import { Title } from '@wovenui/react/components/title';

export default function TitleTruncateExample() {
  return (
    <Title
      size="sm"
      tag="h4"
      truncate
      text="A very long unit description that should truncate with an ellipsis when the container is narrow"
    />
  );
}
