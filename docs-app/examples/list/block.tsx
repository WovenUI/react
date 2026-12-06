import { List } from '@wovenui/react/components/list';
import { Tag } from '@wovenui/react/components/tag';

export default function BlockExample() {
  return (
    <List className="divided">
      <li className="wu-list-item">
        <div className="wu-list-body">
          <p className="wu-list-title">March rent</p>
          <p className="wu-list-text">Unit 1204, $8,500</p>
        </div>
        <Tag variant="success" text="Paid" />
      </li>
      <li className="wu-list-item">
        <div className="wu-list-body">
          <p className="wu-list-title">April rent</p>
          <p className="wu-list-text">Unit 1204, $8,500</p>
        </div>
        <Tag variant="warning" text="Due" />
      </li>
    </List>
  );
}
