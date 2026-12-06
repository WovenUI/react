import { useRef } from 'react';
import { Button } from '@wovenui/react/components/button';
import { useNotifications } from '@wovenui/react/services/notifications';

const LABELS = { success: 'Success', info: 'Info', warning: 'Warning', error: 'Error' };

export default function ToastsExample() {
  const notifications = useNotifications();
  const count = useRef(0);

  const fire = (type: keyof typeof LABELS) => {
    count.current += 1;
    notifications[type](`${LABELS[type]} toast #${count.current}`);
  };

  return (
    <>
      <Button variant="subtle" size="sm" text="Fire success" onClick={() => fire('success')} />
      <Button variant="subtle" size="sm" text="Fire info" onClick={() => fire('info')} />
      <Button variant="subtle" size="sm" text="Fire warning" onClick={() => fire('warning')} />
      <Button variant="subtle" size="sm" text="Fire error" onClick={() => fire('error')} />
    </>
  );
}
