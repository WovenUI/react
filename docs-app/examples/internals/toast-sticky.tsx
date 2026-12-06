import { useRef } from 'react';
import { Button } from '@wovenui/react/components/button';
import { useNotifications } from '@wovenui/react/services/notifications';

export default function ToastStickyExample() {
  const notifications = useNotifications();
  const stickyId = useRef<number | null>(null);

  const start = () => {
    if (stickyId.current !== null) {
      return;
    }
    stickyId.current = notifications.add('Syncing contacts...', 'info', 0);
  };

  const finish = () => {
    if (stickyId.current === null) {
      return;
    }
    notifications.remove(stickyId.current);
    stickyId.current = null;
  };

  return (
    <>
      <Button size="sm" text="Start sync toast" onClick={start} />
      <Button size="sm" text="Finish sync" onClick={finish} />
    </>
  );
}
