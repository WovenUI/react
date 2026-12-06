import { Alert } from '@wovenui/react/components/alert';
import { Button } from '@wovenui/react/components/button';

export default function ActionsExample() {
  return (
    <Alert
      variant="warning"
      title="Check bounced"
      description="Post-dated check #4821 was returned by the bank."
      actions={
        <>
          <Button size="sm" text="Contact tenant" />
          <Button variant="ghost" size="sm" text="Dismiss" />
        </>
      }
    />
  );
}
