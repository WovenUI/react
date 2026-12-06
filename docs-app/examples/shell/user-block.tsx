import { Avatar } from '@wovenui/react/components/avatar';
import { Topbar } from '@wovenui/react/components/topbar';

export default function UserBlockExample() {
  return (
    <Topbar
      brand="Acme"
      user={
        <>
          <Avatar initials="JD" size="sm" />
          <span className="wu-text sm">Jane Doe</span>
        </>
      }
    />
  );
}
