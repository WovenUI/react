import { useState } from 'react';
import { Textarea } from '@wovenui/react/components/textarea';

export default function TextareaExample() {
  const [notes, setNotes] = useState('Ground floor unit, river view, needs minor touch-up before listing.');

  return <Textarea value={notes} rows={4} placeholder="Unit notes" onInput={setNotes} aria-label="Unit notes" />;
}
