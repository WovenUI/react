import { Avatar } from '@wovenui/react/components/avatar';
import { AvatarGroup } from '@wovenui/react/components/avatar-group';

export default function GroupOverflowExample() {
  return (
    <AvatarGroup role="group" aria-label="Assignees">
      <Avatar initials="AM" size="sm" />
      <Avatar initials="SQ" size="sm" />
      <Avatar initials="+3" size="sm" />
    </AvatarGroup>
  );
}
