import { Toolbar } from '@wovenui/react/components/toolbar';
import { Input } from '@wovenui/react/components/input';
import { Button } from '@wovenui/react/components/button';

export default function ToolbarSearchExample() {
  return (
    <Toolbar bordered size="sm">
      <Input size="sm" prefixIcon="⌕" placeholder="Search units" aria-label="Search units" />
      <div className="wu-toolbar-end">
        <Button size="sm" icon="funnel" text="Filters" />
      </div>
    </Toolbar>
  );
}
