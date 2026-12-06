import { Textarea } from '@wovenui/react/components/textarea';

export default function TextareaResizeExample() {
  return (
    <>
      <Textarea resize="none" rows={2} placeholder="Fixed size" aria-label="Note, fixed size" />
      <Textarea resize="vertical" rows={2} placeholder="Grows downward" aria-label="Note, vertical resize" />
      <Textarea resize="horizontal" rows={2} placeholder="Grows sideways" aria-label="Note, horizontal resize" />
      <Textarea resize="both" rows={2} placeholder="Resizes freely" aria-label="Note, free resize" />
    </>
  );
}
