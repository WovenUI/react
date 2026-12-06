import { Panel } from '@wovenui/react/components/panel';
import { Button } from '@wovenui/react/components/button';

export default function SlotsExample() {
  return (
    <Panel
      title="Unit maintenance"
      body={<p className="wu-text sm muted">Named body and footer blocks, the same shape as a card.</p>}
      footer={
        <>
          <Button size="sm" text="Cancel" />
          <Button variant="brand" size="sm" text="Save" />
        </>
      }
    />
  );
}
