import { Textarea } from '@wovenui/react/components/textarea';

export default function TextareaInvalidExample() {
  return <Textarea invalid value="Too long for this field" rows={2} aria-label="Listing summary" />;
}
