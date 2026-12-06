import { Panel } from '@wovenui/react/components/panel';
import { Badge } from '@wovenui/react/components/badge';

export default function HeaderBlockExample() {
  return (
    <Panel
      header={
        <>
          <h3 className="wu-panel-title">Custom header</h3>
          <Badge variant="info" value={3} />
        </>
      }
      body={<>Body content.</>}
    />
  );
}
