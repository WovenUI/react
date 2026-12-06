import { Checkbox } from '@wovenui/react/components/checkbox';

export default function DisabledExample() {
  return (
    <>
      <Checkbox checked disabled label="Disabled checked" />
      <Checkbox disabled label="Disabled unchecked" />
    </>
  );
}
