import { Button } from '@wovenui/react/components/button';
import { useDialogs } from '@wovenui/react/services/dialogs';

export default function ServiceAsyncExample() {
  const dialogs = useDialogs();
  // onConfirm stands in for a request; a rejection would keep the dialog open.
  const ask = () => {
    return dialogs.confirm({
      title: 'Delete vendor?',
      message: 'Summit Maintenance Co. will be removed. The request takes a moment.',
      confirmText: 'Delete',
      confirmingText: 'Deleting...',
      confirmVariant: 'danger',
      onConfirm: () => new Promise((resolve) => setTimeout(resolve, 1200)),
    });
  };

  return <Button text="Async confirm" onClick={ask} />;
}
