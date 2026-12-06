import { Tag } from '@wovenui/react/components/tag';

export default function VariantsExample() {
  return (
    <>
      <Tag text="Default" />
      <Tag variant="brand" text="Brand" />
      <Tag variant="secondary" text="Secondary" />
      <Tag variant="success" text="Success" />
      <Tag variant="warning" text="Warning" />
      <Tag variant="danger" text="Danger" />
      <Tag variant="info" text="Info" />
    </>
  );
}
