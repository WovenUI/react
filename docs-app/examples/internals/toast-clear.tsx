import { Button } from '@wovenui/react/components/button';
import { useNotifications } from '@wovenui/react/services/notifications';

export default function ToastClearExample() {
  const notifications = useNotifications();
  const clear = () => {
    notifications.clear();
  };

  return <Button variant="ghost" size="sm" text="Clear all" onClick={clear} />;
}
