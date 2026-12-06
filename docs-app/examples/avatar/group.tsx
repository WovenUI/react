import { Avatar } from '@wovenui/react/components/avatar';
import { AvatarGroup } from '@wovenui/react/components/avatar-group';

export default function GroupExample() {
  return (
    <AvatarGroup>
      <Avatar initials="AM" />
      <Avatar initials="SQ" />
      <Avatar initials="ON" />
      <Avatar src="https://i.pravatar.cc/100?img=12" alt="Nina Petrova" />
    </AvatarGroup>
  );
}
