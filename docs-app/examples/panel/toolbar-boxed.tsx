import { Toolbar } from '@wovenui/react/components/toolbar';
import { Button } from '@wovenui/react/components/button';

export default function ToolbarBoxedExample() {
  return (
    <Toolbar bordered>
      <div className="wu-toolbar-group">
        <Button size="sm" text="All units" />
        <Button variant="ghost" size="sm" text="Occupied" />
        <Button variant="ghost" size="sm" text="Vacant" />
      </div>
      <span className="wu-toolbar-separator" aria-hidden="true" />
      <Button variant="ghost" size="sm" text="Export" />
      <div className="wu-toolbar-end">
        <Button variant="brand" size="sm" text="Add unit" />
      </div>
    </Toolbar>
  );
}
