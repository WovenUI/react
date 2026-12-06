import { Button } from '@wovenui/react/components/button';
import { Input } from '@wovenui/react/components/input';
import { Topbar } from '@wovenui/react/components/topbar';

export default function SearchExample() {
  return (
    <Topbar
      brand="Acme"
      search={<Input size="sm" prefixIcon="⌕" placeholder="Search" aria-label="Search" />}
      actions={<Button variant="ghost" shape="square" icon="bell" aria-label="Notifications" />}
    />
  );
}
