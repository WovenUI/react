import { Button } from '@wovenui/react/components/button';

export default function IconSlotExample() {
  return (
    <Button
      variant="brand"
      icon={
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      }
    >
      Custom icon
    </Button>
  );
}
