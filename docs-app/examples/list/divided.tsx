import { List } from '@wovenui/react/components/list';

const units = ['Riverside Tower, Unit 1204', 'Downtown Loft, Unit 802', 'Maple Residence, Unit 15A'];

export default function DividedExample() {
  return <List items={units} className="divided" />;
}
