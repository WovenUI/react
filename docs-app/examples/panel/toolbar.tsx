import { Toolbar } from '@wovenui/react/components/toolbar';
import { Button } from '@wovenui/react/components/button';

export default function ToolbarExample() {
  return (
    <Toolbar>
      <div className="wu-toolbar-group">
        <Button size="sm" text="All units" />
        <Button variant="ghost" size="sm" text="Occupied" />
      </div>
      <div className="wu-toolbar-end">
        <Button variant="brand" size="sm" text="Add unit" />
      </div>
    </Toolbar>
  );
}
