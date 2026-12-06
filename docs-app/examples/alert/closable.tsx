import { useState } from 'react';
import { Alert } from '@wovenui/react/components/alert';
import { Button } from '@wovenui/react/components/button';

export default function ClosableExample() {
  const [dismissed, setDismissed] = useState(false);
  const dismiss = () => {
    setDismissed(true);
  };

  const reset = () => {
    setDismissed(false);
  };

  return (
    <>
      {dismissed ? (
        <div className="woven-row">
          <span className="wu-text sm muted">Danger alert dismissed.</span>
          <Button variant="link" size="sm" text="Reset" onClick={reset} data-test-woven-alert-reset="" />
        </div>
      ) : (
        <Alert
          variant="danger"
          title="Maintenance overdue"
          description="Unit 118, Maple Residence has an unresolved AC repair ticket open for 9 days."
          closable
          onClose={dismiss}
        />
      )}
    </>
  );
}
