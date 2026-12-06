import { Textarea } from '@wovenui/react/components/textarea';

export default function TextareaMaxlengthExample() {
  return <Textarea maxlength={80} rows={2} placeholder="Max 80 characters" aria-label="Short note" />;
}
