import { Button } from '@wovenui/react/components/button';
import { useDialogs } from '@wovenui/react/services/dialogs';

export default function ServiceAlertExample() {
  const dialogs = useDialogs();
  const tell = () => {
    return dialogs.alert({
      title: 'Export ready',
      message: 'The CSV has been sent to your email.',
    });
  };

  return <Button text="Alert" onClick={tell} />;
}
